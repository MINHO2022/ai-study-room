<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fn" uri="http://java.sun.com/jsp/jstl/functions" %>
<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI 활용 학습실</title><link rel="stylesheet" href="assets/study.css"></head>
<body><header><div class="bar"><a class="brand" href="courses">AI 활용 학습실</a><nav aria-label="회원 메뉴">
<c:choose><c:when test="${empty sessionScope.memberId}"><a href="signup">회원가입</a><a href="login">로그인</a></c:when><c:otherwise>
<span><c:out value="${sessionScope.loginId}"/> 님</span><a href="experience">기능 경험 조사</a>
<form method="post" action="logout"><input type="hidden" name="csrf" value="${sessionScope.csrf}"><button class="text-button">로그아웃</button></form>
</c:otherwise></c:choose></nav></div></header><main>
<c:if test="${param.survey eq 'saved'}"><p class="notice" role="status">사용 경험을 저장했어요. 아래에서 다음 수업을 확인하세요.</p></c:if>
<section class="sheet spread"><div>
<c:choose><c:when test="${empty sessionScope.memberId}">
<h1>어떤 AI 기능을<br>다음에 써 볼까요?</h1><p>이미 써 본 기능을 건너뛰고, 내 자료와 사용하는 AI에 맞춰 첫 수업을 골라 보세요.</p>
<a class="button primary" href="signup">내 첫 수업 찾기</a>
</c:when><c:when test="${empty recommendation}">
<h1>다음 수업을 직접 골라 보세요</h1><p>선택한 서비스에서 새로 추천할 수업이 없어요. 공통 기초를 포함한 전체 과정을 둘러볼 수 있어요.</p><a href="#courses">전체 과정 보기</a>
</c:when><c:otherwise>
<p class="muted">다음 추천 수업</p><h1><c:out value="${recommendation}"/></h1>
<p><c:out value="${selectedAi}"/>에서 사용 경험과 완료 이력이 없는 수업을 모아, 가입 때 고른 자료에 맞는 순서로 골랐어요.</p>
<c:if test="${not empty knownTitles}"><p class="hint">써 봐서 제외한 기능 · <c:out value="${knownTitles}"/></p></c:if>
<c:choose><c:when test="${recommendation eq 'ChatGPT · 주간 예약'}"><a class="button primary" href="#weekly">주간 예약 연습하기</a></c:when><c:otherwise>
<a class="button" href="#courses">전체 과정 보기</a></c:otherwise></c:choose>
</c:otherwise></c:choose></div>
<aside class="example"><h2>수업 화면 미리보기</h2><p>회의 메모로 요청을 다듬고, 금요일 알림을 두 번 풀어 보세요. 풀이 기록은 이 브라우저에 따로 남아요.</p><a href="portfolio/index.html">시연 열기 →</a></aside></section>
<section class="sheet" id="weekly"><h2>주간 예약 연습</h2>
<form id="practice"><fieldset><legend>금요일 오후 4시 회의가 다음 주에도 있어요. 알림을 어떻게 예약할까요?</legend><div class="choices">
<label class="pick"><input required type="radio" name="repeat" value="once">이번 금요일만</label><label class="pick"><input required type="radio" name="repeat" value="weekly">매주 금요일</label>
</div></fieldset><button>선택 확인</button></form><p id="feedback" class="feedback" role="status"></p></section>
<div class="section-title"><h2 id="courses">전체 과정</h2><span>수업 ${fn:length(titles)}개</span></div><div class="catalog">
<c:forTokens items="공통,ChatGPT,Claude,Gemini" delims="," var="service"><div class="card"><h3>${service}</h3><ul>
<c:forEach var="title" items="${titles}"><c:if test="${fn:substringBefore(title, ' · ') eq service}"><li><c:out value="${fn:substringAfter(title, ' · ')}"/></li></c:if></c:forEach>
</ul></div></c:forTokens></div></main>
<script>
document.getElementById('practice').addEventListener('submit', event => {
  event.preventDefault();
  const weekly = new FormData(event.target).get('repeat') === 'weekly';
  document.getElementById('feedback').textContent = weekly
    ? '매주 반복되므로 다음 주 금요일에도 알림이 옵니다.'
    : '이번 금요일에 한 번만 실행됩니다. 다음 주에도 받으려면 반복 주기를 다시 골라 보세요.';
});
</script></body></html>
