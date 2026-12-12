<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<c:set var="title" value="${signup ? '회원가입' : '로그인'}"/>
<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · AI 활용 학습실</title><link rel="stylesheet" href="assets/study.css"></head>
<body><header><div class="bar"><a class="brand" href="courses">AI 활용 학습실</a>
<nav><a href="${signup ? 'login' : 'signup'}">${signup ? '로그인' : '회원가입'}</a></nav></div></header>
<main class="narrow"><h1>${title}</h1>
<c:if test="${signup}"><p>평소 다루는 자료와 사용하는 AI를 고르면, 다음 화면에서 써 본 기능을 표시할 수 있어요.</p></c:if>
<c:if test="${not empty error}"><p class="notice error" role="alert"><c:out value="${error}"/></p></c:if>
<form class="sheet" method="post" action="${signup ? 'signup' : 'login'}">
<input type="hidden" name="csrf" value="${sessionScope.csrf}">
<label class="field">아이디 <input name="login" value="<c:out value='${param.login}'/>" pattern="[A-Za-z0-9_]{3,32}" required autocomplete="username"></label>
<c:if test="${signup}"><small>영문, 숫자, 밑줄 3~32자</small></c:if>
<label class="field">비밀번호 <input name="password" type="password" required minlength="8" maxlength="128" autocomplete="${signup ? 'new-password' : 'current-password'}"></label>
<c:if test="${signup}">
<fieldset><legend>평소 어떤 자료를 다루나요?</legend><p class="hint">공통 수업에 나올 예시와 첫 추천에 쓰여요.</p><div class="choices">
<c:forEach var="activity" items="${activities}"><label class="pick"><input type="radio" required name="job" value="${activity.key}" ${param.job eq activity.key ? 'checked' : ''}><c:out value="${activity.value}"/></label></c:forEach>
</div></fieldset>
<fieldset><legend>사용하는 AI를 모두 골라 주세요</legend><div class="choices">
<c:forEach var="service" items="${services}"><label class="pick"><input type="checkbox" name="service" value="${service}" ${selectedServices.contains(service) ? 'checked' : ''}>${service}</label></c:forEach>
</div></fieldset></c:if>
<button class="primary">${signup ? '가입하고 경험 조사하기' : '로그인'}</button>
</form></main></body></html>
