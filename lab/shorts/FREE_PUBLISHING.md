# 무료 업로드 방법 (2026-12-17 확인)

## 문제
Metricool 무료 요금제는 **한 달에 20개까지만 게시**됩니다(매월 1일 초기화). 12월 몫은 이미 다 썼습니다.
- 12/17 07:10, 08:40, 10:00 썰냥우체국 019~021이 "You have reached your Metricool account limit"로 **실패**했습니다.
- 12/17~19에 예약된 릴스 약 20개(썰냥우체국 023~038, PlotMeow 영어판)도 1월 1일 전에는 같은 이유로 실패할 가능성이 높습니다.

## 해결 (모두 무료, 개수 제한 없음)
| 플랫폼 | 방법 | 한도 |
|---|---|---|
| YouTube Shorts | YouTube Studio(앱 또는 PC) → 업로드 → 공개 상태 **예약** | 무료, 개수 제한 없음 |
| Instagram 릴스 | 인스타그램 앱 → 릴스 만들기 → 고급 설정 → **이 게시물 예약** (프로페셔널 계정) | 무료, 최대 75일 앞, 하루 25개 |
| Instagram 릴스 (PC) | Meta Business Suite → 플래너 | 무료, 약 한 달 앞 |
| Metricool | **분석 전용**으로만 사용 (분석은 무료이고 한도와 무관). 반응 확인은 계속 여기서 함 | — |

## 확신실험실 예약표 (YouTube Studio, 한국 시간)
Metricool 데이터 기준 이 채널의 시청 피크는 평일 15~16시입니다.
| 날짜 | 시간 | 파일 | 키트 |
|---|---|---|---|
| 12/18 (금) | 16:00 | lab/shorts/media/hr01_elevator.mp4 | upload/hr01_elevator.md |
| 12/19 (토) | 16:00 | lab/shorts/media/gq01_bread.mp4 | upload/gq01_bread.md |
| 12/20 (일) | 16:00 | lab/shorts/media/ep01_pizza.mp4 | upload/ep01_pizza.md |
| 12/21 (월) | 16:00 | lab/shorts/media/gq02_alarm.mp4 | upload/gq02_alarm.md |
| 12/22 (화) | 16:00 | lab/shorts/media/ep02_mars.mp4 | upload/ep02_mars.md |
| 12/23 (수) | 16:00 | lab/shorts/media/ep03_petrov.mp4 | upload/ep03_petrov.md |
| 12/24 (목) | 16:00 | lab/shorts/media/ep04_postit.mp4 | upload/ep04_postit.md |
일곱 편을 한 번에 업로드하고 예약만 걸어 두면 약 15분이면 끝납니다. 규칙괴담(hr, 공포), 기괴극장(gq, 코미디), 실화(ep) 세 형식을 섞어 올립니다. 그래야 첫 주 안에 형식별 3초 이탈률과 조회수를 비교할 수 있습니다. 업로드 키트 맨 위의 "n번째 업로드" 번호는 무시하고, 이 표의 순서를 따르세요. 각 영상에서 "변경되었거나 합성된 콘텐츠 = 예"를 체크하세요.

## 업로드 양 조절
지금 이 채널에는 다른 자동 작업이 약 80분마다 쇼츠를 올리고 있습니다(12/16 하루에 12편). 그중 9편은 조회수가 1~4회입니다. 같은 형식의 영상을 하루 10편 넘게 올리면 YouTube가 "대량 생산, 반복" 콘텐츠로 판정할 위험이 커집니다. **하루 1~3편**이 안전합니다.

## 완전 자동화가 필요하다면 (무료이지만 1회 설정 필요)
YouTube Data API는 무료입니다(하루 할당량 안에서 여러 편 업로드 가능). 다만 Google Cloud 프로젝트와 OAuth 로그인은 오너만 설정할 수 있습니다. 또 검수(무료 신청)를 받기 전에는 API로 올린 영상이 **비공개로 잠깁니다**. 그래서 지금은 Studio 예약이 더 빠르고 확실합니다.
