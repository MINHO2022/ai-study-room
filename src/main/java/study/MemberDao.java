package study;

import java.security.*;
import java.sql.*;
import java.util.Set;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

final class MemberDao {
    private static byte[] derive(String password, byte[] salt) {
        PBEKeySpec key = new PBEKeySpec(password.toCharArray(), salt, 600_000, 256);
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(key).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        } finally {
            key.clearPassword();
        }
    }

    long register(String login, String password, String occupation, Set<String> services) throws SQLException {
        byte[] salt = new byte[16];
        new SecureRandom().nextBytes(salt);
        byte[] hash = derive(password, salt);
        try (Connection db = MissionDao.connect()) {
            db.setAutoCommit(false);
            try (var account = db.prepareStatement(
                    "INSERT INTO member_account(login_id,salt,password_hash,occupation) VALUES (?,?,?,?)",
                    Statement.RETURN_GENERATED_KEYS);
                 var service = db.prepareStatement("INSERT INTO member_service(member_id,service) VALUES (?,?)")) {
                account.setString(1, login);
                account.setBytes(2, salt);
                account.setBytes(3, hash);
                account.setString(4, occupation);
                account.executeUpdate();
                try (var keys = account.getGeneratedKeys()) {
                    if (!keys.next()) throw new SQLException("회원 번호 생성 실패");
                    long id = keys.getLong(1);
                    for (String name : services) {
                        service.setLong(1, id);
                        service.setString(2, name);
                        service.addBatch();
                    }
                    service.executeBatch();
                    db.commit();
                    return id;
                }
            } catch (SQLException e) {
                db.rollback();
                throw e;
            }
        }
    }

    Long authenticate(String login, String password) throws SQLException {
        try (var db = MissionDao.connect();
             var query = db.prepareStatement("SELECT id,salt,password_hash FROM member_account WHERE login_id=?")) {
            query.setString(1, login);
            try (var rows = query.executeQuery()) {
                boolean found = rows.next();
                byte[] actual = derive(password, found ? rows.getBytes("salt") : new byte[16]);
                if (found && MessageDigest.isEqual(actual, rows.getBytes("password_hash"))) {
                    return rows.getLong("id");
                }
                return null;
            }
        }
    }
}
