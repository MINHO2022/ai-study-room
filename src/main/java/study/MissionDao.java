package study;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class MissionDao {
    static Connection connect() throws SQLException {
        return DriverManager.getConnection("jdbc:h2:~/ai-study-room");
    }

    public void initialize() throws SQLException {
        try (Connection db = connect(); Statement sql = db.createStatement()) {
            sql.execute("RUNSCRIPT FROM 'classpath:catalog.sql' CHARSET 'UTF-8'");
        }
    }

    public String recommendedTitle(long memberId) throws SQLException {
        try (Connection db = connect();
             var query = db.prepareStatement("""
                     SELECT m.title FROM member_account a
                     JOIN member_service s ON s.member_id = a.id
                     JOIN mission m ON m.service = s.service
                     JOIN mission_priority p ON p.occupation = a.occupation AND p.mission_id = m.id
                     WHERE a.id = ?
                       AND NOT EXISTS (SELECT 1 FROM member_experience e
                           WHERE e.member_id = a.id AND e.mission_id = m.id)
                       AND NOT EXISTS (SELECT 1 FROM member_completion c
                           WHERE c.member_id = a.id AND c.mission_id = m.id)
                     ORDER BY p.priority, m.id FETCH FIRST 1 ROW ONLY
                     """)) {
            query.setLong(1, memberId);
            try (var row = query.executeQuery()) {
                return row.next() ? row.getString(1) : null;
            }
        }
    }

    public List<String> titles() throws SQLException {
        try (Connection db = connect(); Statement sql = db.createStatement();
             ResultSet rows = sql.executeQuery("SELECT title FROM mission ORDER BY id")) {
            List<String> titles = new ArrayList<>();
            while (rows.next()) {
                titles.add(rows.getString("title"));
            }
            return titles;
        }
    }
}
