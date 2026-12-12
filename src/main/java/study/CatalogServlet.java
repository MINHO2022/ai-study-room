package study;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.sql.SQLException;
import java.util.stream.Collectors;

@WebServlet(value = "/courses", loadOnStartup = 1)
public class CatalogServlet extends HttpServlet {
    private final MissionDao missions = new MissionDao();
    private final ExperienceDao experience = new ExperienceDao();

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
                var options = experience.options(memberId);
                request.setAttribute("selectedAi", options.stream().map(ExperienceDao.Option::service)
                        .distinct().collect(Collectors.joining(", ")));
                request.setAttribute("knownTitles", options.stream().filter(ExperienceDao.Option::selected)
                        .map(ExperienceDao.Option::title).collect(Collectors.joining(", ")));
            }
            request.setAttribute("titles", missions.titles());
            request.getRequestDispatcher("/WEB-INF/catalog.jsp").forward(request, response);
        } catch (SQLException error) {
            throw new ServletException("수업 목록 조회 실패", error);
        }
    }
}
