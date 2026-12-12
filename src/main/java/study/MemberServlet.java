package study;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.sql.SQLException;
import java.util.*;

@WebServlet(urlPatterns = {"/signup", "/login", "/logout"})
public class MemberServlet extends HttpServlet {
    private final MemberDao members = new MemberDao();
    // The keys also identify existing member accounts and recommendation priorities in H2.
    private static final Map<String, String> ACTIVITIES = new LinkedHashMap<>();
    static {
        ACTIVITIES.put("사무·기획", "회의 메모");
        ACTIVITIES.put("교육·연구", "관찰 기록");
        ACTIVITIES.put("개발·IT", "오류 로그");
    }
    private static final List<String> SERVICES = List.of("ChatGPT", "Claude", "Gemini");

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        if ("/logout".equals(req.getServletPath())) {
            res.sendError(405);
            return;
        }
        HttpSession session = req.getSession();
        if (session.getAttribute("csrf") == null) session.setAttribute("csrf", UUID.randomUUID().toString());
        req.setAttribute("signup", "/signup".equals(req.getServletPath()));
        req.setAttribute("activities", ACTIVITIES);
        req.setAttribute("services", SERVICES);
        String[] selected = req.getParameterValues("service");
        req.setAttribute("selectedServices", selected == null ? List.of() : Arrays.asList(selected));
        res.setHeader("Cache-Control", "no-store");
        req.getRequestDispatcher("/WEB-INF/member.jsp").forward(req, res);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        req.setCharacterEncoding("UTF-8");
        HttpSession session = req.getSession(false);
        String token = req.getParameter("csrf");
        if (session == null || token == null || !token.equals(session.getAttribute("csrf"))) {
            res.sendError(403);
            return;
        }
        String path = req.getServletPath();
        if ("/logout".equals(path)) {
            session.invalidate();
            res.sendRedirect(req.getContextPath() + "/courses");
            return;
        }
        String login = Objects.toString(req.getParameter("login"), "").trim();
        String password = Objects.toString(req.getParameter("password"), "");
        boolean signup = "/signup".equals(path);
        String error = signup ? "아이디와 비밀번호를 확인하고, 자료 한 가지와 AI 한 개 이상을 골라 주세요." : "아이디 또는 비밀번호를 확인해 주세요.";
        Long id = null;
        if (login.matches("[A-Za-z0-9_]{3,32}") && password.length() >= 8 && password.length() <= 128) {
            try {
                if (signup) {
                    String job = req.getParameter("job");
                    String[] picks = req.getParameterValues("service");
                    if (ACTIVITIES.containsKey(job) && picks != null) {
                        Set<String> selected = new LinkedHashSet<>(Arrays.asList(picks));
                        if (!selected.isEmpty() && SERVICES.containsAll(selected)) {
                            id = members.register(login, password, job, selected);
                        }
                    }
                } else {
                    id = members.authenticate(login, password);
                }
            } catch (SQLException e) {
                if (!signup || !"23505".equals(e.getSQLState())) throw new ServletException(e);
                error = "이미 사용 중인 아이디입니다.";
            }
        }
        if (id == null) {
            res.setStatus(signup ? 400 : 401);
            req.setAttribute("error", error);
            doGet(req, res);
            return;
        }
        req.changeSessionId();
        session.setAttribute("memberId", id);
        session.setAttribute("loginId", login);
        session.setAttribute("csrf", UUID.randomUUID().toString());
        res.sendRedirect(req.getContextPath() + (signup ? "/experience" : "/courses"));
    }
}
