# Vault:Don 썸네일 이미지 규격 (IMAGE_SPEC)

Don 확정 규격 (2026-12-06). 썸네일 저장처는 GitHub 저장소가 아니라 **Cloudinary**다.
이전 로컬 규격(512px / WebP 품질 82, `vault/thumbs/*.webp`)과
그 다음 안(384×384 JPEG q85를 `vault/thumbs/*.jpg`로 저장)은 모두 폐기됨.

## 저장처 — Cloudinary
- 클라우드 이름: `x4eukv2d`
- 업로드: Unsigned 프리셋 `Unsigned` (기존 도시에 방식과 동일)
- public_id 규칙: 타일 thumb 키(예: `expr-01`) → `vault/<키>` (예: `vault/expr-01`)
- 저장소(GitHub Pages)에는 데이터 JSON만 둔다. **로컬 `vault/thumbs/` 파일은 쓰지 않으며,
  썸네일 이미지를 저장소에 넣지 않는다.** GitHub Pages 1GB 제한 걱정은 없어졌다.
  (전 타일 37,628개에 썸네일을 붙이면 384/q85 기준 약 940MB였으나, Cloudinary에 두므로 해당 없음.)

## 업로드 시 압축 규격 (사이트 내 이미지 등록)
1. 브라우저 캔버스에서 **1:1 정사각형 센터 크롭 → 384×384 JPEG, 품질 85**로 압축한다.
   캔버스 출력에는 EXIF 등 메타데이터가 들어가지 않으므로 메타데이터 제거는 별도 처리 없이 보장된다.
   실측 21,699~32,307바이트/장.
2. **바이트 크기 + SHA-256 검증** 후 업로드한다. 스테이징할 바이트가 처리한 바이트와 같은지 재확인하고,
   불일치하면 업로드하지 않고 오류를 표시한다.
   (SHA-256은 보안 컨텍스트(https/localhost)에서만 계산할 수 있다. 미지원 환경에서는 바이트 크기 검증만 수행한다.)
3. 원본은 절대 업로드하지 않는다.
4. Cloudinary Unsigned 업로드:
   `POST https://api.cloudinary.com/v1_1/x4eukv2d/image/upload`
   FormData: `file`(처리본) + `upload_preset=Unsigned` + `public_id=vault/<키>`
5. 반환된 `secure_url`의 `public_id`(`vault/<키>`)에서 키 부분을 타일 `thumb` 필드로 저장한다.
   (타일 JSON은 기존대로 GitHub에 저장한다.)

## 표시 URL (Cloudinary 변환 — 크기 분리)
- 목록·썸네일: `https://res.cloudinary.com/x4eukv2d/image/upload/w_400,q_auto,f_auto/vault/<키>.jpg`
- 대표(상세 보기): `https://res.cloudinary.com/x4eukv2d/image/upload/w_800,q_auto,f_auto/vault/<키>.jpg`
- 라이트박스(상세 이미지 클릭): `https://res.cloudinary.com/x4eukv2d/image/upload/w_1600,q_auto,f_auto/vault/<키>.jpg`
- `img` 태그에는 `loading="lazy"`를 적용한다.
- 예전 로컬 작은 썸네일(256×256 JPEG 품질 70, `<키>_s.jpg`)은 더 이상 만들지 않는다.
  목록용 작은 크기는 Cloudinary 변환 `w_400`이 대신한다 (별도 파일 없음).

## 이미지 붙는 범위
- **이미지는 Don이 직접 등록한 타일에만 붙이고, 나머지는 텍스트 그대로 둔다.**
  썸네일이 없는 타일은 플레이스홀더(NO IMAGE)로 표시한다.
  전 타일 자동 썸네일 생성 같은 기능은 만들지 않는다.
- 현재 이미지가 있는 타일은 표정 샘플 4장뿐이다 (`expr-01`~`expr-04`).
  Cloudinary 업로드는 총괄이 따로 진행 중이다.

## 삭제 주의
- 공개 페이지 코드에서 Cloudinary 자동 삭제는 불가하다 (`api_secret` 서명이 필요하기 때문).
- 타일을 삭제해도 이미지는 Cloudinary에 남는다. 삭제는 Cloudinary 대시보드에서 수동으로 정리한다.
  타일 삭제 확인 문구에도 이 안내가 들어 있다.
