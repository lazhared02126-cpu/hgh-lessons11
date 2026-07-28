window.HGH_buildCards = function(containerId, translations) {
  var mainContainer = document.getElementById(containerId);
  if (!mainContainer) return;

  var yearPrograms = window.HGH_YEAR_PROGRAMS;

  // تعيين بادئة اسم الملف لكل سنة
function getYearPrefix(yearId) {
  // الابتدائية
  if (['y05','y06','y07','y08','y09'].indexOf(yearId) !== -1) {
    return yearId + 'ele';
  }
  // الثانوية
  if (yearId === 'y1sec') return 'y01sec';
  if (yearId === 'y2sec') return 'y02sec';
  if (yearId === 'y3sec') return 'y03sec';
  if (yearId === 'y4sec') return 'y04sec';
  return yearId;
}

  function generateLink(yearId, type, modNum, lesNum, partNum, sectionId) {
    if (partNum === undefined) partNum = null;
    if (sectionId === undefined) sectionId = 'noSection';
    var yearPrefix = getYearPrefix(yearId);
    var secPart = sectionId === 'noSection' ? 'noSection' : sectionId;
    var base = 'HGH_' + yearPrefix + '_' + secPart + '_' + type + '_lessons_mod' + modNum + '_lesson' + lesNum;
    if (partNum !== null) base += '_part' + partNum;
    return base + '.html';
  }

  function generateExerciseLink(yearId, type, modNum, lesNum, partNum, sectionId) {
    if (partNum === undefined) partNum = null;
    if (sectionId === undefined) sectionId = 'noSection';
    var yearPrefix = getYearPrefix(yearId);
    var secPart = sectionId === 'noSection' ? 'noSection' : sectionId;
    var base = 'HGH_' + yearPrefix + '_' + secPart + '_' + type + '_exercisess_mod' + modNum + '_lesson' + lesNum;
    if (partNum !== null) base += '_part' + partNum;
    return base + '.html';
  }

  function generatePedagogyLink(yearId, type, sectionId) {
    if (sectionId === undefined) sectionId = 'noSection';
    var yearPrefix = getYearPrefix(yearId);
    return 'HGH_' + yearPrefix + '_' + sectionId + '_' + type + '_pedagogy_document1.html';
  }

  var state = {};

  // بناء البطاقات (كما هو دون تغيير)
  for (var yearId in yearPrograms) {
    var year = yearPrograms[yearId];
    var card = document.createElement('div');
    card.className = 'HGH-History-year-card';
    card.innerHTML = '<h2 data-i18n="' + yearId + '.title">' + year.title.ar + '</h2>';

    if (year.sections) {
      for (var secId in year.sectionPrograms) {
        var secPrograms = year.sectionPrograms[secId];
        if (!secPrograms || secPrograms.length === 0) continue;
        var secTitle = year.sections[secId].title;
        var secDetails = document.createElement('details');
        secDetails.className = 'HGH-History-section-details';
        secDetails.innerHTML = '<summary data-i18n="' + yearId + '.sections.' + secId + '.title">' + secTitle.ar + '</summary>';
        var secContent = document.createElement('div');
        secContent.style.padding = '6px 10px';

        secPrograms.forEach(function(prog) {
          var i18nPath = yearId + '.' + secId + '.' + prog.type;
          var progDetails = document.createElement('details');
          progDetails.className = 'HGH-History-program-section';
          progDetails.innerHTML = '<summary>' + prog.icon + ' <span data-i18n="' + i18nPath + '.subject">' + prog.subject.ar + '</span></summary>';
          var progContent = document.createElement('div');
          progContent.className = 'HGH-History-program-content';

          prog.modules.forEach(function(mod, mi) {
            var modNum = mi + 1;
            var modDetails = document.createElement('details');
            modDetails.className = 'HGH-History-module';
            modDetails.open = (mi === 0);
            var modPath = i18nPath + '.mod' + modNum;
            modDetails.innerHTML = '<summary data-i18n="' + modPath + '.name">' + mod.name.ar + '</summary>';
            var modContent = document.createElement('div');
            modContent.className = 'HGH-History-module-content';

            mod.lessons.forEach(function(les, li) {
              var lesNum = li + 1;
              var lesPath = modPath + '.lesson' + lesNum;
              if (les.parts) {
                var lesDetails = document.createElement('details');
                lesDetails.className = 'HGH-History-lesson';
                lesDetails.innerHTML = '<summary><span class="HGH-History-lesson-title-text" data-i18n="' + lesPath + '.title">' + les.title.ar + '</span><span class="HGH-History-expand-toggle">▶</span></summary>';
                var lesContent = document.createElement('div');
                lesContent.className = 'HGH-History-lesson-content';
                les.parts.forEach(function(part, pi) {
                  var partNum = pi + 1;
                  var partPath = lesPath + '.part' + partNum;
                  var lessonLink = generateLink(yearId, prog.type, modNum, lesNum, partNum, secId);
                  var exerciseLink = generateExerciseLink(yearId, prog.type, modNum, lesNum, partNum, secId);
                  state[lessonLink] = 'notReady';
                  state[exerciseLink] = 'notReady';
                  var partItem = document.createElement('div');
                  partItem.className = 'HGH-History-part-item';
                  partItem.innerHTML = '<span class="HGH-History-part-name" data-i18n="' + partPath + '">' + part.title.ar + '</span>'
                    + '<span><a href="' + lessonLink + '" class="HGH-History-lesson-link"><span data-i18n="lesson.button">📄 درس</span></a>'
                    + '<a href="' + exerciseLink + '" class="HGH-History-exercises-link"><span data-i18n="exercise.button">تمارين</span></a></span>';
                  lesContent.appendChild(partItem);
                });
                lesDetails.appendChild(lesContent);
                modContent.appendChild(lesDetails);
              } else {
                var lessonLink = generateLink(yearId, prog.type, modNum, lesNum, null, secId);
                var exerciseLink = generateExerciseLink(yearId, prog.type, modNum, lesNum, null, secId);
                state[lessonLink] = 'notReady';
                state[exerciseLink] = 'notReady';
                var fullLesson = document.createElement('div');
                fullLesson.className = 'HGH-History-full-lesson';
                fullLesson.innerHTML = '<span class="HGH-History-lesson-name" data-i18n="' + lesPath + '.title">' + les.title.ar + '</span>'
                  + '<span><a href="' + lessonLink + '" class="HGH-History-lesson-link"><span data-i18n="lesson.button">📄 درس</span></a>'
                  + '<a href="' + exerciseLink + '" class="HGH-History-exercises-link"><span data-i18n="exercise.button">تمارين</span></a></span>';
                modContent.appendChild(fullLesson);
              }
            });
            modDetails.appendChild(modContent);
            progContent.appendChild(modDetails);
          });

          var pedagogicDiv = document.createElement('div');
          pedagogicDiv.className = 'HGH-History-pedagogic-docs';
          var pedLink = generatePedagogyLink(yearId, prog.type, secId);
          state[pedLink] = 'notReady';
          pedagogicDiv.innerHTML = '📋 <span data-i18n="' + i18nPath + '.pedagogy.label">' + prog.pedagogy.label.ar + '</span> <a href="' + pedLink + '" data-i18n="' + i18nPath + '.pedagogy.linkText">' + prog.pedagogy.linkText.ar + '</a>';
          progContent.appendChild(pedagogicDiv);

          progDetails.appendChild(progContent);
          secContent.appendChild(progDetails);
        });
        secDetails.appendChild(secContent);
        card.appendChild(secDetails);
      }
    } else {
      // سنة عادية (ابتدائية / أولى ثانوي)
      year.programs.forEach(function(prog) {
        var i18nPath = yearId + '.' + prog.type;
        var progDetails = document.createElement('details');
        progDetails.className = 'HGH-History-program-section';
        progDetails.innerHTML = '<summary>' + prog.icon + ' <span data-i18n="' + i18nPath + '.subject">' + prog.subject.ar + '</span></summary>';
        var progContent = document.createElement('div');
        progContent.className = 'HGH-History-program-content';

        prog.modules.forEach(function(mod, mi) {
          var modNum = mi + 1;
          var modDetails = document.createElement('details');
          modDetails.className = 'HGH-History-module';
          modDetails.open = (mi === 0);
          var modPath = i18nPath + '.mod' + modNum;
          modDetails.innerHTML = '<summary data-i18n="' + modPath + '.name">' + mod.name.ar + '</summary>';
          var modContent = document.createElement('div');
          modContent.className = 'HGH-History-module-content';

          mod.lessons.forEach(function(les, li) {
            var lesNum = li + 1;
            var lesPath = modPath + '.lesson' + lesNum;
            if (les.parts) {
              var lesDetails = document.createElement('details');
              lesDetails.className = 'HGH-History-lesson';
              lesDetails.innerHTML = '<summary><span class="HGH-History-lesson-title-text" data-i18n="' + lesPath + '.title">' + les.title.ar + '</span><span class="HGH-History-expand-toggle">▶</span></summary>';
              var lesContent = document.createElement('div');
              lesContent.className = 'HGH-History-lesson-content';
              les.parts.forEach(function(part, pi) {
                var partNum = pi + 1;
                var partPath = lesPath + '.part' + partNum;
                var lessonLink = generateLink(yearId, prog.type, modNum, lesNum, partNum);
                var exerciseLink = generateExerciseLink(yearId, prog.type, modNum, lesNum, partNum);
                state[lessonLink] = 'notReady';
                state[exerciseLink] = 'notReady';
                var partItem = document.createElement('div');
                partItem.className = 'HGH-History-part-item';
                partItem.innerHTML = '<span class="HGH-History-part-name" data-i18n="' + partPath + '">' + part.title.ar + '</span>'
                  + '<span><a href="' + lessonLink + '" class="HGH-History-lesson-link"><span data-i18n="lesson.button">📄 درس</span></a>'
                  + '<a href="' + exerciseLink + '" class="HGH-History-exercises-link"><span data-i18n="exercise.button">تمارين</span></a></span>';
                lesContent.appendChild(partItem);
              });
              lesDetails.appendChild(lesContent);
              modContent.appendChild(lesDetails);
            } else {
              var lessonLink = generateLink(yearId, prog.type, modNum, lesNum);
              var exerciseLink = generateExerciseLink(yearId, prog.type, modNum, lesNum);
              state[lessonLink] = 'notReady';
              state[exerciseLink] = 'notReady';
              var fullLesson = document.createElement('div');
              fullLesson.className = 'HGH-History-full-lesson';
              fullLesson.innerHTML = '<span class="HGH-History-lesson-name" data-i18n="' + lesPath + '.title">' + les.title.ar + '</span>'
                + '<span><a href="' + lessonLink + '" class="HGH-History-lesson-link"><span data-i18n="lesson.button">📄 درس</span></a>'
                + '<a href="' + exerciseLink + '" class="HGH-History-exercises-link"><span data-i18n="exercise.button">تمارين</span></a></span>';
              modContent.appendChild(fullLesson);
            }
          });
          modDetails.appendChild(modContent);
          progContent.appendChild(modDetails);
        });

        var pedagogicDiv = document.createElement('div');
        pedagogicDiv.className = 'HGH-History-pedagogic-docs';
        var pedLink = generatePedagogyLink(yearId, prog.type);
        state[pedLink] = 'notReady';
        pedagogicDiv.innerHTML = '📋 <span data-i18n="' + i18nPath + '.pedagogy.label">' + prog.pedagogy.label.ar + '</span> <a href="' + pedLink + '" data-i18n="' + i18nPath + '.pedagogy.linkText">' + prog.pedagogy.linkText.ar + '</a>';
        progContent.appendChild(pedagogicDiv);

        progDetails.appendChild(progContent);
        card.appendChild(progDetails);
      });
    }

    mainContainer.appendChild(card);
  }

  window.HGH_linkStates = state;
  console.log('HGH_linkStates created successfully');
  return state;
};