package study;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public final class ExperienceDao {
    public record Option(int id, String service, String title, boolean selected) {}

    List<Option> options(long member) throws SQLException {
        try (var db = MissionDao.connect()) {
            return options(db, member);
        }
    }

    private List<Option> options(Connection db, long member) throws SQLException {
        try (var query = db.prepareStatement("""
                SELECT m.id, m.service, m.title, e.mission_id IS NOT NULL AS selected
                FROM member_service s JOIN mission m ON m.service = s.service
                LEFT JOIN member_experience e ON e.member_id = s.member_id AND e.mission_id = m.id
                WHERE s.member_id = ? ORDER BY m.service, m.id
                """)) {
            query.setLong(1, member);
            List<Option> result = new ArrayList<>();
            try (var rows = query.executeQuery()) {
                while (rows.next()) {
                    result.add(new Option(rows.getInt(1), rows.getString(2), rows.getString(3), rows.getBoolean(4)));
                }
            }
            return result;
        }
    }

    boolean save(long member, Set<Integer> selected) throws SQLException {
        try (var db = MissionDao.connect()) {
            db.setAutoCommit(false);
            try (var lock = db.prepareStatement("SELECT id FROM member_account WHERE id = ? FOR UPDATE");
                 var add = db.prepareStatement("INSERT INTO member_experience(member_id, mission_id) VALUES (?, ?)");
                 var remove = db.prepareStatement("DELETE FROM member_experience WHERE member_id = ? AND mission_id = ?")) {
                lock.setLong(1, member);
                try (var account = lock.executeQuery()) {
                    if (!account.next()) {
                        db.rollback();
                        return false;
                    }
                }
                List<Option> options = options(db, member);
                if (!options.stream().map(Option::id).toList().containsAll(selected)) {
                    db.rollback();
                    return false;
                }
                for (Option option : options) {
                    boolean checked = selected.contains(option.id());
                    if (checked == option.selected()) continue;
                    var update = checked ? add : remove;
                    update.setLong(1, member);
                    update.setInt(2, option.id());
                    update.addBatch();
                }
                remove.executeBatch();
                add.executeBatch();
                db.commit();
                return true;
            } catch (SQLException e) {
                db.rollback();
                throw e;
            }
        }
    }
}
