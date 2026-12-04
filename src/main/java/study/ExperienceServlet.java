package study;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.sql.SQLException;
import java.util.HashSet;
import java.util.Set;

@WebServlet("/experience")
public class ExperienceServlet extends HttpServlet {
    private final ExperienceDao experience = new ExperienceDao();

    @Override
    protected void service(HttpServletRequest req, HttpServletResponse res) throws IOException, ServletException {
        res.setHeader("Cache-Control", "no-store");
        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("memberId") == null) {
            res.sendRedirect(req.getContextPath() + "/login");
            return;
        }
        super.service(req, res);
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException, ServletException {
        try {
            req.setAttribute("options", experience.options((Long) req.getSession().getAttribute("memberId")));
            req.getRequestDispatcher("/WEB-INF/experience.jsp").forward(req, res);
        } catch (SQLException e) {
            throw new ServletException("기능 경험 조회 실패", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws IOException, ServletException {
        String token = req.getParameter("csrf");
        if (token == null || !token.equals(req.getSession().getAttribute("csrf"))) {
            res.sendError(403);
            return;
        }
        Set<Integer> selected = new HashSet<>();
        String[] values = req.getParameterValues("mission");
        try {
            if (values != null) {
                for (String value : values) selected.add(Integer.parseInt(value));
            }
            if (!experience.save((Long) req.getSession().getAttribute("memberId"), selected)) {
                res.sendError(400);
                return;
            }
        } catch (NumberFormatException e) {
            res.sendError(400);
            return;
        } catch (SQLException e) {
            throw new ServletException("기능 경험 저장 실패", e);
        }
        res.sendRedirect(req.getContextPath() + "/experience?saved=1");
    }
}
