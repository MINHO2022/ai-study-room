package study;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class MissionDao {
    private Connection connect() throws SQLException {
        return DriverManager.getConnection("jdbc:h2:~/ai-study-room");
    }

    public void initialize() throws SQLException {
        try (Connection db = connect(); Statement sql = db.createStatement()) {
            sql.execute("RUNSCRIPT FROM 'classpath:catalog.sql' CHARSET 'UTF-8'");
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
