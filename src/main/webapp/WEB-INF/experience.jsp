<%@ page contentType="text/html;charset=UTF-8" import="java.util.List,study.ExperienceDao.Option" %>
<%! private static String escape(String value) {
    return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
} %>
<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>기능 경험 설문 · AI 활용 학습실</title>
<style>body{max-width:40rem;margin:3rem auto;padding:0 1rem;font:1rem/1.7 system-ui}fieldset{margin:1rem 0}label{display:block}button{font:inherit}</style>
</head><body><main><a href="courses">학습실 홈</a><h1>기능 경험 설문</h1>
<p>사용해 본 기능을 선택하세요. 모두 처음이라면 빈 상태로 저장하세요.</p>
<% if ("1".equals(request.getParameter("saved"))) { %><p role="status">응답을 저장했습니다.</p><% } %>
<form method="post" action="experience">
<input type="hidden" name="csrf" value="${sessionScope.csrf}">
<% String service = null;
   for (Object row : (List<?>) request.getAttribute("options")) {
       Option option = (Option) row;
       if (!option.service().equals(service)) {
           if (service != null) { %></fieldset><% }
           service = option.service(); %><fieldset><legend><%= escape(service) %></legend><%
       } %>
<label><input type="checkbox" name="mission" value="<%= option.id() %>" <%= option.selected() ? "checked" : "" %>><%= escape(option.title()) %></label>
<% } if (service != null) { %></fieldset><% } %>
<button>응답 저장</button></form></main></body></html>
