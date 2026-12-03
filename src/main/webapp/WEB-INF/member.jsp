<%@ page contentType="text/html;charset=UTF-8" import="java.util.List" %>
<% boolean signup = request.getAttribute("jakarta.servlet.forward.servlet_path").equals("/signup");
   String title = signup ? "회원가입" : "로그인"; %>
<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><%= title %> · AI 활용 학습실</title>
<style>body{max-width:32rem;margin:3rem auto;padding:0 1rem;font:1rem/1.7 system-ui}label,fieldset{display:block;margin:1rem 0}fieldset label{display:inline-block;margin:.3rem}input,select,button{font:inherit}</style>
</head><body><main>
<a href="courses">학습실 홈</a><h1><%= title %></h1>
<% if (request.getAttribute("error") != null) { %><p role="alert">${error}</p><% } %>
<form method="post" action="<%= signup ? "signup" : "login" %>">
<input type="hidden" name="csrf" value="${sessionScope.csrf}">
<label>아이디 <input name="login" pattern="[A-Za-z0-9_]{3,32}" required autocomplete="username"></label>
<% if (signup) { %><small>영문, 숫자, 밑줄 3~32자</small><% } %>
<label>비밀번호 <input name="password" type="password" required minlength="8" maxlength="128"
 autocomplete="<%= signup ? "new-password" : "current-password" %>"></label>
<% if (signup) { %>
<label>직군 <select name="job" required><option value="">선택</option>
<% for (Object job : (List<?>)request.getAttribute("jobs")) { %><option><%= job %></option><% } %>
</select></label>
<fieldset><legend>사용하는 서비스 (하나 이상)</legend>
<% for (Object service : (List<?>)request.getAttribute("services")) { %>
<label><input type="checkbox" name="service" value="<%= service %>"><%= service %></label><% } %>
</fieldset><% } %>
<button><%= title %></button>
</form></main></body></html>
