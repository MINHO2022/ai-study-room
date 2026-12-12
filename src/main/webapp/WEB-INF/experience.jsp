<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fn" uri="http://java.sun.com/jsp/jstl/functions" %>
<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>기능 경험 조사 · AI 활용 학습실</title><link rel="stylesheet" href="assets/study.css"></head>
<body><header><div class="bar"><a class="brand" href="courses">AI 활용 학습실</a><nav><a href="courses">학습 홈</a></nav></div></header>
<main class="narrow"><h1>어떤 기능을 써 봤나요?</h1><p>직접 써 본 기능만 체크하세요. 처음이라면 비워 두어도 돼요. 체크한 기능은 첫 추천에서 빠집니다.</p>
<form class="sheet" method="post" action="experience"><input type="hidden" name="csrf" value="${sessionScope.csrf}">
<c:forEach var="group" items="${groups}"><fieldset><legend><c:out value="${group.key}"/></legend><div class="choices">
<c:forEach var="option" items="${group.value}"><label class="pick"><input type="checkbox" name="mission" value="${option.id()}" ${option.selected() ? 'checked' : ''}><c:out value="${fn:substringAfter(option.title(), ' · ')}"/></label></c:forEach>
</div></fieldset></c:forEach>
<button class="primary">저장하고 추천 보기</button></form></main></body></html>
