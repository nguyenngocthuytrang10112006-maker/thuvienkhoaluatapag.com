// Dữ liệu mẫu cho chế độ dùng thử. Lượt xem và lượt tải là số minh họa.
window.PALETTE = [['#d81e5b','#fff'],['#ffb81c','#2a1136'],['#087f7c','#fff'],['#5cc4ff','#2a1136'],['#ff7a59','#2a1136'],
  ['#6c4bd8','#fff'],['#ffa9c9','#2a1136'],['#1f5fe0','#fff'],['#c9e265','#2a1136'],['#2a1136','#fff']];
window.TYPES = ['Giáo trình','Bài giảng','Đề cương','Tình huống','Văn bản pháp luật','Đề thi, ôn tập','Bài nghiên cứu','Khác'];
window.GROUPS = ['Cơ sở ngành','Chuyên ngành luật','Đại cương','Ngoại ngữ và kỹ năng'];
window.SEED = {
  subjects: [
    ['ll','Lý luận Nhà nước và Pháp luật','Lý luận','Cơ sở ngành',0,'Nền tảng về nhà nước, quy phạm, quan hệ pháp luật và trách nhiệm pháp lý.'],
    ['hp','Luật Hiến pháp','Hiến pháp','Cơ sở ngành',1,'Tổ chức bộ máy nhà nước, quyền con người, quyền và nghĩa vụ công dân.'],
    ['hc','Luật Hành chính','Hành chính','Chuyên ngành luật',2,'Quản lý hành chính nhà nước, quyết định hành chính, xử lý vi phạm.'],
    ['tt','Pháp luật về Thanh tra','Thanh tra','Chuyên ngành luật',5,'Thanh tra, tiếp công dân, giải quyết khiếu nại và tố cáo.'],
    ['ds','Luật Dân sự','Dân sự','Chuyên ngành luật',3,'Tài sản, nghĩa vụ, hợp đồng, bồi thường thiệt hại, thừa kế.'],
    ['hs','Luật Hình sự','Hình sự','Chuyên ngành luật',9,'Tội phạm, cấu thành tội phạm, hình phạt và các biện pháp tư pháp.'],
    ['tr','Triết học Mác - Lênin','Triết học','Đại cương',4,'Phép biện chứng duy vật, lý luận nhận thức, duy vật lịch sử.'],
    ['nc','Phương pháp nghiên cứu khoa học','Nghiên cứu khoa học','Đại cương',7,'Chọn đề tài, thiết kế nghiên cứu, trích dẫn và viết báo cáo.'],
    ['ta','Tiếng Anh pháp lý','Tiếng Anh pháp lý','Ngoại ngữ và kỹ năng',6,'Thuật ngữ, đọc hợp đồng và án lệ bằng tiếng Anh.'],
    ['kn','Kỹ năng tranh tụng','Tranh tụng','Ngoại ngữ và kỹ năng',8,'Lập luận, đặt câu hỏi, viết bản luận cứ, diễn án.']
  ],
  // môn, tiêu đề, loại, mô tả, nhãn, người đăng (g: giảng viên, s: sinh viên), số ngày trước, lượt xem, lượt tải, nội dung
  docs: [
    ['nc','Khung đề cương nghiên cứu khoa học sinh viên','Đề cương','Bố cục từng phần kèm câu hỏi tự kiểm tra trước khi nộp.','đề cương, NCKH','g',1,186,94,
`## 1. Tính cấp thiết
- Vấn đề thực tiễn nào đang tồn tại? Số liệu hoặc vụ việc nào chứng minh?
- Quy định hiện hành đã giải quyết đến đâu, còn khoảng trống nào?

## 2. Tổng quan tình hình nghiên cứu
- Nhóm công trình trong nước và nhóm công trình nước ngoài.
- Điểm kế thừa, điểm chưa được giải quyết.

## 3. Mục tiêu và câu hỏi nghiên cứu
Mỗi mục tiêu cụ thể nên trả lời đúng một câu hỏi nghiên cứu.

## 4. Đối tượng và phạm vi
Giới hạn rõ về nội dung, không gian và thời gian.

## 5. Phương pháp
- Phân tích, tổng hợp quy định pháp luật.
- So sánh luật: chọn tiêu chí trước, chọn quốc gia sau.
- Khảo sát, phỏng vấn: nêu rõ mẫu, cách chọn mẫu và cách bảo vệ thông tin người tham gia.

## 6. Dự kiến kết quả
Kiến nghị phải nối trực tiếp với bất cập đã chỉ ra ở phần thực trạng.`],
    ['ds','Phân tích tình huống theo phương pháp IRAC','Tình huống','Bốn bước Issue, Rule, Application, Conclusion và lỗi thường gặp.','IRAC, bài tập','g',2,241,133,
`## Issue: xác định vấn đề pháp lý
Viết thành câu hỏi có thể trả lời có hoặc không. Một tình huống thường có nhiều vấn đề, hãy tách riêng từng vấn đề.

## Rule: căn cứ pháp luật
- Ghi đủ điều, khoản, điểm và số hiệu văn bản.
- Kiểm tra tình trạng hiệu lực tại thời điểm phát sinh sự kiện.

## Application: áp dụng
Đối chiếu từng điều kiện của quy phạm với từng tình tiết. Đây là phần cốt lõi của bài làm.

## Conclusion: kết luận
Trả lời thẳng câu hỏi ở bước đầu, không đưa thêm tình tiết mới.

## Lỗi thường gặp
- Chép nguyên điều luật mà không áp dụng.
- Bỏ qua lập luận của bên còn lại.
- Dùng văn bản đã hết hiệu lực.`],
    ['tt','Khung so sánh thanh tra, kiểm tra và giám sát','Bài giảng','Bảy tiêu chí để tự lập bảng so sánh từ văn bản hiện hành.','so sánh, thanh tra','g',3,158,71,
`Người học tự điền nội dung từ văn bản đang có hiệu lực, tra tại vbpl.vn, rồi mang đến lớp thảo luận.

## Bảy tiêu chí
- Chủ thể tiến hành
- Đối tượng chịu tác động
- Căn cứ phát sinh
- Phạm vi, nội dung
- Trình tự, thủ tục
- Thẩm quyền áp dụng biện pháp xử lý
- Giá trị pháp lý của kết quả

## Câu hỏi thảo luận
- Khi nào một hoạt động kiểm tra nội bộ có thể dẫn tới kiến nghị thanh tra?
- Mô hình thanh tra Quốc hội ở một số nước gợi mở điều gì cho Việt Nam?`],
    ['ll','Đọc cấu trúc quy phạm pháp luật','Bài giảng','Nhận diện giả định, quy định, chế tài qua cách đặt câu hỏi.','quy phạm, nhập môn','g',5,203,88,
`## Ba câu hỏi để tách quy phạm
- Giả định: ai, trong hoàn cảnh nào?
- Quy định: được làm gì, phải làm gì, không được làm gì?
- Chế tài: hậu quả bất lợi nếu không tuân thủ là gì?

## Lưu ý
Một điều luật có thể chứa nhiều quy phạm, và một quy phạm có thể nằm rải ở nhiều điều luật. Không phải điều luật nào cũng thể hiện đủ ba bộ phận.

## Bài tập
Chọn ba điều luật ở ba văn bản khác nhau, tách từng bộ phận và chỉ ra bộ phận nào được viện dẫn sang nơi khác.`],
    ['hp','Câu hỏi ôn tập: tổ chức bộ máy nhà nước','Đề thi, ôn tập','Mười hai câu hỏi chia theo ba mức độ.','ôn tập, tự luận','g',6,312,170,
`## Mức nhận biết
- Trình bày khái niệm bộ máy nhà nước.
- Kể tên các nguyên tắc tổ chức và hoạt động của bộ máy nhà nước.
- Nêu vị trí pháp lý của Quốc hội.
- Nêu vị trí pháp lý của Chính phủ.

## Mức phân tích
- Phân tích quan hệ giữa Quốc hội và Chính phủ.
- Phân tích nguyên tắc phân công, phối hợp và kiểm soát quyền lực nhà nước.
- So sánh cơ chế chất vấn và lấy phiếu tín nhiệm.
- Phân tích tính độc lập của Tòa án trong xét xử.

## Mức vận dụng
- Đánh giá một mô hình bảo hiến của nước ngoài và khả năng tham khảo.
- Bình luận một phiên chất vấn gần đây dưới góc độ kiểm soát quyền lực.
- Đề xuất một cách tăng sự tham gia của người dân trong xây dựng pháp luật.
- Xây dựng dàn ý cho đề tài về chính quyền địa phương.`],
    ['hc','Bảng kiểm khi phân tích quyết định hành chính','Tình huống','Danh sách kiểm tra thẩm quyền, hình thức, thủ tục và nội dung.','bảng kiểm, kỹ năng','g',8,129,64,
`## Thẩm quyền
- Người ký có thẩm quyền ban hành không? Có ủy quyền hợp lệ không?

## Hình thức
- Đủ thể thức, viện dẫn đúng căn cứ, văn bản căn cứ còn hiệu lực.

## Thủ tục
- Đúng trình tự, đúng thời hạn, đã lập biên bản hoặc lấy ý kiến khi pháp luật yêu cầu.

## Nội dung
- Sự kiện có chứng cứ, quy định áp dụng đúng đối tượng, mức xử lý nằm trong khung.

## Kết luận
Xác định vi phạm nào ảnh hưởng đến tính hợp pháp và hướng khiếu nại hoặc khởi kiện tương ứng.`],
    ['hs','Các bước xác định cấu thành tội phạm','Tình huống','Quy trình làm bài tập định tội danh.','định tội, bài tập','g',9,277,121,
`- Tóm tắt tình tiết theo trình tự thời gian.
- Xác định khách thể bị xâm hại.
- Mô tả mặt khách quan: hành vi, hậu quả, quan hệ nhân quả.
- Xác định chủ thể: tuổi, năng lực trách nhiệm hình sự, dấu hiệu chủ thể đặc biệt nếu có.
- Xác định mặt chủ quan: lỗi, động cơ, mục đích.
- So với tội danh gần nhất và nêu dấu hiệu phân biệt.
- Kết luận tội danh, khung hình phạt, tình tiết tăng nặng và giảm nhẹ.`],
    ['ta','Thuật ngữ hợp đồng Anh - Việt','Giáo trình','Mười lăm thuật ngữ cốt lõi kèm nghĩa.','từ vựng, contract','s',4,164,97,
`- offer: đề nghị giao kết
- acceptance: chấp nhận đề nghị
- consideration: nghĩa vụ đối ứng (khái niệm của thông luật)
- breach: vi phạm
- remedy: biện pháp khắc phục
- damages: tiền bồi thường thiệt hại
- termination: chấm dứt
- force majeure: sự kiện bất khả kháng
- governing law: luật áp dụng
- jurisdiction: thẩm quyền tài phán
- void: vô hiệu
- voidable: có thể bị tuyên vô hiệu
- indemnity: bồi hoàn
- assignment: chuyển giao quyền
- severability: tính độc lập của điều khoản`],
    ['tr','Sơ đồ ôn ba quy luật của phép biện chứng duy vật','Đề thi, ôn tập','Vai trò, nội dung chính và ví dụ gợi ý.','ôn tập, triết','b',11,198,102,
`## Quy luật thống nhất và đấu tranh của các mặt đối lập
Chỉ ra nguồn gốc, động lực của sự phát triển.

## Quy luật chuyển hóa từ lượng thành chất và ngược lại
Chỉ ra cách thức của sự phát triển. Từ khóa: độ, điểm nút, bước nhảy.

## Quy luật phủ định của phủ định
Chỉ ra khuynh hướng của sự phát triển. Từ khóa: tính kế thừa, đường xoáy ốc.

## Gợi ý làm bài
Mỗi quy luật chuẩn bị một ví dụ tự nhiên, một ví dụ xã hội và một ví dụ từ chính việc học.`],
    ['kn','Dàn ý bản luận cứ bảo vệ','Đề cương','Khung viết ngắn gọn cho phiên diễn án.','diễn án, viết','c',13,117,59,
`## Mở đầu
Giới thiệu tư cách tham gia và yêu cầu của thân chủ.

## Các luận điểm
- Mỗi luận điểm gồm một câu kết luận, chứng cứ, căn cứ pháp luật và lập luận nối.
- Xếp luận điểm mạnh nhất lên trước.

## Phản biện
Nêu lập luận mạnh nhất của phía bên kia và trả lời trực tiếp.

## Đề nghị
Nêu cụ thể nội dung đề nghị Hội đồng xét xử chấp nhận.`],
    ['nc','Phiếu ghi chú tài liệu tham khảo','Khác','Mẫu ghi chép để không bỏ sót nguồn khi trích dẫn.','trích dẫn, biểu mẫu','s',0,0,0,
`- Tên tác giả:
- Tên công trình:
- Nơi công bố, năm, số trang:
- Đường dẫn và ngày truy cập:
- Luận điểm chính:
- Câu cần trích nguyên văn (kèm số trang):
- Nhận xét của người đọc:`,'pending']
  ],
  // [thứ tự tài liệu, lượt đẩy trong 7 ngày, trong 30 ngày, cũ hơn]
  votes: [[1,6,9,3],[2,9,18,8],[3,4,7,2],[4,2,8,6],[5,7,16,14],[6,1,5,3],[7,5,12,9],[8,8,11,4],[9,3,9,5],[10,2,4,2]],
  // phòng, vai người gửi, số phút trước, nội dung, thứ tự tài liệu đính kèm
  chat: [['','g',1510,'Chào cả lớp, từ tuần này tài liệu và thông báo chung sẽ trao đổi tại đây.'],['','s',1470,'Dạ em cảm ơn thầy cô ạ.'],
    ['','b',190,'Mọi người ôn Hiến pháp xem bộ câu hỏi này nhé, chia mức độ rất rõ.',5],['','c',172,'Hay quá, mình vừa đẩy một lượt rồi.'],['','s',41,'Nhóm nào làm thuyết trình tuần tới chưa có đề tài thì nhắn mình với.'],
    ['ds','s',320,'Tình huống tuần này có cần nêu cả thời hiệu khởi kiện không ạ?'],['ds','g',300,'Có, em đặt ở phần căn cứ pháp luật rồi áp dụng vào mốc thời gian của tình huống.',2]],
  sources: [
    ['Văn bản pháp luật Việt Nam',[
      ['Cơ sở dữ liệu quốc gia về văn bản pháp luật','https://vbpl.vn','Bộ Tư pháp. Có tình trạng hiệu lực và lược đồ văn bản, từ Trung ương đến địa phương.'],
      ['Hệ thống văn bản Chính phủ','https://vanban.chinhphu.vn','Nghị định, quyết định, chỉ thị kèm bản PDF gốc.'],
      ['Cổng thông tin điện tử Quốc hội','https://quochoi.vn','Luật, nghị quyết và tiến độ các dự thảo luật.'],
      ['Thư viện Pháp luật','https://thuvienphapluat.vn','Tra cứu chuyên sâu, một phần nội dung cần tài khoản trả phí.'],
      ['LuatVietnam','https://luatvietnam.vn','Tra cứu, tin pháp luật và văn bản mới.']]],
    ['Pháp luật nước ngoài và so sánh luật',[
      ['EUR-Lex','https://eur-lex.europa.eu','Pháp luật và án lệ của Liên minh châu Âu.'],
      ['Legal Information Institute','https://www.law.cornell.edu','Luật Hoa Kỳ, do Trường Luật Cornell duy trì.'],
      ['WorldLII','http://www.worldlii.org','Tra cứu án lệ, luật và tạp chí luật của nhiều quốc gia.']]],
    ['Công trình khoa học',[
      ['Google Scholar','https://scholar.google.com','Tìm bài báo, sách và số lần được trích dẫn.'],
      ['DOAJ','https://doaj.org','Danh mục tạp chí khoa học truy cập mở.']]]
  ]
};
