/* 데이터 파일 목록. 객체를 담은 파일을 더하면 여기에 이름을 적는다. */
["a-data", "b-learn", "c-keras", "d-general", "e-vision", "f-vision2", "g-seq", "h-seq2"].forEach(function (f) {
  document.write('<script src="data/' + f + '.js"><\/script>');
});
