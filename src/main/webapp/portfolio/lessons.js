'use strict';

// The mission IDs and their sort order match catalog.sql.
// 2026-12-20 (KST) · 실습 목적에 따라 첫 추천과 요청 작성 예시를 연결한다.
const purposes = {
  review: {
    label: '수업 내용 복습', order: [4,14,7,15,6,11,3,5,8,10,2,9,12,13,16],
    source: '웹서비스 수업 필기: forward는 같은 요청을 JSP로 넘긴다. redirect는 브라우저가 새로 요청한다.',
    goal: '글을 등록한 뒤 새로고침하는 예로 forward와 redirect의 차이를 복습하고 싶다.',
    reader: 'JSP를 배우는 나', format: '결과를 먼저 물어보고, 내가 답하면 이유 설명하기'
  },
  team: {
    label: '프로젝트 관리', order: [5,7,12,3,13,2,8,10,14,6,9,15,4,11,16],
    source: '팀플 일정: 목요일까지 목록 화면을 완성한다. 지수는 JSP, 민호는 DB 조회를 맡았다. 통합 테스트 담당자는 아직 정하지 않았다.',
    goal: '목요일에 두 기능을 합치려면 무엇부터 해야 할지 팀원과 정하고 싶다.',
    reader: '같이 개발하는 팀원', format: '할 일, 담당자, 먼저 끝나야 할 작업을 표로 정리하기'
  },
  web: {
    label: '웹 개발', order: [4,9,15,5,7,10,2,8,16,6,11,12,3,13,14],
    source: '게시판에서 제목을 입력하고 등록을 눌렀다. JSP 입력 이름은 subject인데 서블릿은 title을 읽어서 빈 제목이라는 메시지가 뜬다.',
    goal: '등록 버튼을 누른 뒤 제목이 어디에서 빠지는지 직접 확인하고 싶다.',
    reader: '서블릿을 처음 쓰는 개발자', format: '확인할 코드 두 곳과 수정 후 다시 해 볼 동작 하나'
  }
};

// 기존 프로필은 작성 중인 요청과 함께 원래 예시를 유지한다.
const materials = {
  ...purposes,
  meeting: {
    label: '회의 메모', order: [3,13,5,7,12,2,8,10,14,6,9,15,4,11,16],
    source: '금요일 회의 메모\n시연은 월요일. 지수는 발표 자료, 민호는 시연 계정 준비. 배포 날짜는 미정.',
    goal: '회의 결과를 팀원에게 공유하고 싶다.', reader: '회의에 못 온 팀원', format: '결정 사항과 담당자를 표로 정리'
  },
  observation: {
    label: '관찰 기록', order: [4,14,5,7,15,2,9,12,3,10,13,6,8,11,16],
    source: '새싹 관찰 기록\n월요일 2cm, 수요일 3cm. 수요일에만 창가로 옮겼다. 물을 준 양은 기록하지 않았다.',
    goal: '두 관찰에서 달라진 점을 정리하고 싶다.', reader: '다음 관찰을 맡을 짝', format: '관찰 사실과 확인할 질문을 나눠서 정리'
  },
  log: {
    label: '오류 로그', order: [9,15,5,7,10,2,8,16,6,11,12,3,4,13,14],
    source: '실행 기록\n목록 조회는 200. 저장 버튼을 누르면 400. 요청 항목 중 title이 비어 있다.',
    goal: '저장에 실패한 이유를 좁히고 싶다.', reader: '같은 화면을 고칠 팀원', format: '증상, 가능한 원인, 확인 순서로 정리'
  }
};
const serviceNames = ['ChatGPT', 'Claude', 'Gemini'];

// Explorations give feedback on each choice. Only the weekly quiz has a correct answer.
const lessonList = [
  {id:1, service:'공통', title:'목표가 분명한 요청 만들기', task:'같은 자료로 독자와 출력 형식을 바꿔 봅니다.'},
  {id:2, service:'ChatGPT', title:'Space', task:'새 팀원이 지난 논의를 따라올 자리를 정하세요.',
    source:'세 사람이 참고 문서와 결정 사항을 함께 볼 예정입니다.', choices:[
      ['개인 대화에 남긴다','나만 되짚을 수 있어요. 팀원에게는 따로 전달해야 해요.'],
      ['함께 쓰는 공간에 자료를 모은다','팀원이 같은 자료를 참고할 수 있어요. 공유할 범위도 확인하세요.']]},
  {id:3, service:'ChatGPT', title:'주간 예약', task:'금요일 오후 4시 회의 알림을 다음 주에도 받아 봅니다.'},
  {id:4, service:'ChatGPT', title:'학습 모드', task:'강의 뒤 혼자서도 설명할 수 있는지 확인하세요.',
    source:'JDBC 흐름을 복습 중입니다. 해설을 보면 알겠는데 혼자 설명하기 어렵습니다.',choices:[
      ['해설을 먼저 읽는다','흐름을 빠르게 훑을 수 있어요. 책을 덮고 연결 순서를 말해 보세요.'],
      ['한 문제씩 묻고 내 답을 기다리게 한다','내가 답한 뒤 막힌 단계만 다시 물을 수 있어요. 첫 질문은 “Connection 다음에 무엇을 준비할까?”예요.']]},
  {id:5, service:'ChatGPT', title:'프로젝트', task:'어제 자료와 오늘 대화를 이어 보세요.',
    source:'같은 과제를 사흘째 진행 중입니다. 처음 올린 요구사항과 어제 고친 내용을 다시 참고해야 합니다.', choices:[
      ['새 대화마다 자료를 다시 붙인다','필요한 부분만 고를 수 있지만 다음 대화 때도 다시 가져와야 해요.'],
      ['같은 프로젝트에 관련 자료를 모은다','작업별 자료와 대화를 함께 볼 수 있어요. 오래된 자료의 버전도 확인하세요.']]},
  {id:6, service:'ChatGPT', title:'메모리 관리', task:'오늘만 쓸 고객 사례와 계속 쓸 문체를 구분하세요.',
    source:'가상의 고객 사례는 오늘만 씁니다. 반면 “답은 짧게”라는 선호는 다음 대화에서도 쓰고 싶어요.', choices:[
      ['고객 사례를 임시 대화에서 연습한다','이번 사례를 다음 대화의 개인화에 쓰지 않으려는 목적에 맞아요.'],
      ['앞으로 쓸 문체를 메모리 설정에서 확인한다','반복해서 적용할 문체에 맞는 선택이에요. 일회성 사례와 문체 선호를 구분하세요.']]},
  {id:7, service:'Claude', title:'Projects', task:'팀 발표 자료에서 기능 이름을 통일해 보세요.',
    source:'발표 자료 세 장에 같은 버튼이 ‘등록’, ‘추가’, ‘작성’으로 적혀 있어요. 실제 화면에는 ‘등록’이라고 나옵니다.',choices:[
      ['슬라이드 한 장을 대화에 붙인다','이 장의 표현을 고칠 수 있어요. 새 대화에서 다른 장을 검토할 때는 버튼 이름을 다시 알려 주세요.'],
      ['프로젝트 지침에 “버튼 이름은 실제 화면과 맞춘다”를 적는다','같은 프로젝트에서 다음 장을 검토할 때도 이 기준을 쓸 수 있어요. 실제 화면과 결과를 대조해 보세요.']]},
  {id:8, service:'Claude', title:'플러그인', task:'반복되는 문서 검토에 어떤 도구가 필요한지 살펴보세요.',
    source:'매주 같은 검토 절차를 쓰고 있어 문서 검토용 플러그인을 살펴보고 있습니다.',choices:[
      ['설명과 접근 범위부터 본다','용도와 권한을 읽고 지금 자료에 필요한 기능인지 판단할 수 있어요.'],
      ['먼저 문서 한 편을 손으로 검토한다','반복할 단계가 불분명할 때 알맞아요. 같은 단계가 나오면 도구와 비교해 보세요.']]},
  {id:9, service:'Claude', title:'Artifacts', task:'한 장짜리 안내문을 보면서 문구를 고쳐 보세요.',
    source:'안내문은 거의 완성됐습니다. 참가 신청 문장만 바꾸고 전체 결과를 다시 보고 싶어요.',choices:[
      ['대화에서 바꿀 문장만 받는다','문장 후보를 빠르게 비교할 수 있어요. 안내문에 반영한 모습은 따로 확인해야 해요.'],
      ['결과물을 열고 해당 문단을 수정한다','안내문 전체에서 고친 문단의 위치와 앞뒤 흐름을 함께 확인할 수 있어요.']]},
  {id:10, service:'Claude', title:'커넥터', task:'팀 문서에서 마지막으로 바뀐 내용을 찾으세요.',
    source:'팀 문서에 저장한 공지의 마지막 수정 내용을 확인하려 합니다.',choices:[
      ['기억나는 내용만 적어서 묻는다','초안에는 쓸 수 있어도 마지막 수정 내용은 원문과 대조해야 해요.'],
      ['권한이 있는 자료를 연결한다','접근할 원문과 권한을 확인하고 최신 문서의 해당 부분을 살펴볼 수 있어요.']]},
  {id:11, service:'Claude', title:'사용량 관리', task:'예산표를 읽는 데 필요한 만큼만 자료를 고르세요.',
    source:'18쪽 회의록 중 필요한 것은 3쪽 예산표입니다. 금액 단위는 앞 문단에, 기준 기간은 각주에 있습니다.',choices:[
      ['숫자가 있는 표만 보낸다','금액 단위와 기간이 빠져 같은 숫자도 다르게 해석할 수 있어요.'],
      ['표와 단위, 기간을 함께 보낸다','질문에 필요한 수치와 해석 조건을 함께 전달해요.'],
      ['회의록 18쪽 전체를 보낸다','배경은 충분하지만 무관한 쪽도 들어가요. 계정의 사용 한도는 따로 확인하세요.']]},
  {id:12, service:'Gemini', title:'연결된 앱', task:'메일에서 회의 시간을 찾고 원문과 대조하세요.',
    source:'회의 시간이 바뀌었다는 메일이 왔습니다. 확정 시간을 확인해야 합니다.',choices:[
      ['메일 제목만 보고 시간을 짐작한다','제목이 같아도 시간이 달라질 수 있어요. 본문 날짜를 확인하세요.'],
      ['연결한 메일 앱에서 원문을 찾는다','계정과 접근 범위를 확인한 뒤 최신 메일 본문의 날짜와 시간을 대조할 수 있어요.']]},
  {id:13, service:'Gemini', title:'예약 작업', task:'반복되는 준비 작업의 요일과 주기를 정하세요.',
    source:'매주 월요일 아침에 한 주의 준비 목록을 확인하고 싶어요.',choices:[
      ['다음 월요일 한 번','이번 주 준비에는 맞지만 그다음 주에는 다시 지정해야 해요.'],
      ['매주 월요일 오전','한 번 정한 반복 규칙이 다음 주에도 이어지는 설정이에요.']]},
  {id:14, service:'Gemini', title:'Gems', task:'매번 다시 쓰던 복습 지시를 정리하세요.',
    source:'늘 “내가 답하면 힌트부터 줘”라고 요청합니다. 과목이 바뀌어도 복습 방식은 같습니다.',choices:[
      ['이번 시험 범위를 고정 지시에 넣는다','이번 과목에는 맞아도 다음 과목에서 예전 범위가 남아요.'],
      ['복습 방식만 고정하고 범위는 매번 준다','계속 쓸 규칙과 매회 달라지는 자료를 나눌 수 있어요.']]},
  {id:15, service:'Gemini', title:'Canvas', task:'초안의 한 문단을 고치고 앞뒤가 맞는지 보세요.',
    source:'발표 초안 중 결론 한 문단의 순서를 바꾸고 싶어요.',choices:[
      ['결론 후보만 따로 적는다','짧은 후보를 만들기 쉬워요. 고른 문단을 초안에 다시 넣어 읽어 보세요.'],
      ['전체 초안을 펼쳐 두고 결론을 고친다','같은 문서 안에서 고친 문장이 앞 문단과 어울리는지 확인할 수 있어요.']]},
  {id:16, service:'Gemini', title:'모델 선택', task:'짧은 교정과 여러 조건의 비교에 쓸 모드를 고르세요.',
    source:'공지문 오탈자 교정과, 예산·수용 인원·날짜를 모두 맞출 행사 일정 비교가 남았습니다.',choices:[
      ['오탈자 교정에 빠른 응답을 우선한다','짧은 교정에 맞아요. 수정된 고유명사와 날짜는 원문으로 확인하세요.'],
      ['일정 비교에 추론을 우선한다','여러 조건을 차례로 비교할 때 알맞아요. 금액과 날짜는 원자료와 대조하세요.']]}
];

// Official references listed in the project proposal (2026-11-30), in lesson ID order.
const officialHelp = [
  "https://support.microsoft.com/en-us/microsoft-365-copilot/get-started-writing-prompts-in-microsoft-365-copilot",
  "https://help.openai.com/en/articles/20001549-getting-started-with-space-in-chatgpt",
  "https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt",
  "https://help.openai.com/en/articles/11780217-using-study-mode-in-chatgpt",
  "https://help.openai.com/en/articles/10169521-projects-in-chatgpt",
  "https://help.openai.com/en/articles/8590148-memory-in-chatgpt",
  "https://support.claude.com/en/articles/9517075-what-are-projects",
  "https://support.claude.com/en/articles/13837440-use-plugins-in-claude",
  "https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them",
  "https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities",
  "https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work",
  "https://support.google.com/gemini/answer/15229592",
  "https://support.google.com/gemini/answer/16316416",
  "https://support.google.com/gemini/answer/15146780",
  "https://support.google.com/gemini/answer/16047321",
  "https://support.google.com/gemini/answer/16275805"
];
