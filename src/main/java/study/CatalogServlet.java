package study;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet(value = "/courses", loadOnStartup = 1)
public class CatalogServlet extends HttpServlet {
    private final MissionDao missions = new MissionDao();

    @Override
    public void init() throws ServletException {
        try {
            Class.forName("org.h2.Driver");
            missions.initialize();
        } catch (ClassNotFoundException | SQLException error) {
            throw new ServletException("수업 목록 초기화 실패", error);
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws IOException, ServletException {
        try {
            response.setHeader("Cache-Control", "no-store");
            HttpSession session = request.getSession(false);
            if (session != null && session.getAttribute("memberId") instanceof Long memberId) {
                request.setAttribute("recommendation", missions.recommendedTitle(memberId));
            }
            request.setAttribute("titles", missions.titles());
            request.getRequestDispatcher("/WEB-INF/catalog.jsp").forward(request, response);
        } catch (SQLException error) {
            throw new ServletException("수업 목록 조회 실패", error);
        }
    }
}
