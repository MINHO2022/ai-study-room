<%@ page contentType="text/html;charset=UTF-8" import="java.util.List" %>
<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AI 활용 학습실</title>
<style>body{max-width:48rem;margin:4rem auto;padding:0 1.25rem;font:1rem/1.7 system-ui;color:#18352e;background:#f8faf6}h1{letter-spacing:-.05em}li{padding:.45rem;border-bottom:1px solid #d3dfd5}fieldset{border:1px solid #a2b8ac;padding:1rem}button{padding:.5rem 1rem}</style></head>
<body><main><h1>AI 활용 학습실</h1>
<nav aria-label="회원 메뉴">
<% if (session.getAttribute("memberId") == null) { %>
<a href="signup">회원가입</a> · <a href="login">로그인</a>
<% } else { %>
<span>${sessionScope.loginId} 님</span>
<a href="experience">기능 경험 설문</a>
<form method="post" action="logout"><input type="hidden" name="csrf" value="${sessionScope.csrf}"><button>로그아웃</button></form>
<% } %></nav>
<% if (session.getAttribute("memberId") != null) { %>
<section><h2>추천 수업</h2>
<% String recommendation = (String) request.getAttribute("recommendation");
   if (recommendation == null) { %>
<p>선택한 서비스에서 새로 추천할 수업이 없습니다. <a href="#courses">전체 과정 보기</a></p>
<% } else { %>
<p><strong><%= recommendation.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;") %></strong></p>
<p>사용 중인 서비스에서 경험하거나 완료한 수업을 제외하고 직군에 맞춰 골랐습니다.</p>
<% } %></section><% } %>
<h2>주간 예약 연습</h2>
<form id="practice"><fieldset><legend>다음 주에도 금요일 오후 4시에 알림을 받으려면?</legend>
<label><input required type="radio" name="repeat" value="once"> 이번 금요일만</label>
<label><input required type="radio" name="repeat" value="weekly"> 매주 금요일</label>
<button>선택 확인</button></fieldset></form>
<p id="feedback" role="status"></p>
<h2 id="courses">전체 과정</h2><ul>
<% for (Object title : (List<?>)request.getAttribute("titles")) { %>
<li><%= title.toString().replace("&","&amp;").replace("<","&lt;").replace(">","&gt;") %></li>
<% } %></ul></main>
<script>
document.querySelector('#practice').addEventListener('submit', event => {
  event.preventDefault();
  const weekly = new FormData(event.target).get('repeat') === 'weekly';
  document.querySelector('#feedback').textContent = weekly
    ? '매주 반복되므로 다음 주 금요일에도 알림이 옵니다.'
    : '이번 금요일에 한 번만 실행됩니다. 반복 주기를 다시 골라 보세요.';
});
</script></body></html>
