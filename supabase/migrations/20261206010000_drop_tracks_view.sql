-- tracks → places 이름 변경 3단계. 사용자 앱·어드민이 places 코드로 운영 배포된 뒤(#97, 2026-12-06) 옛 이름 호환 view를 걷는다.
-- 이후 #96 이전 배포로 Vercel 롤백하면 tracks를 찾지 못해 트랙 화면이 깨진다.
-- cascade 없이 지우므로 이 view에 기대는 객체가 남아 있으면 실패하고 아무것도 바뀌지 않는다.

drop view public.tracks;

notify pgrst, 'reload schema';
