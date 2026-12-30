/* =========================================================
   咸宁 · 我的游记
   本地保存 / 照片压缩 / 编辑删除 / 景点筛选
   ========================================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "xn_journal_entries";
  var MAX_ENTRIES = 20;
  var MAX_PHOTOS = 3;
  var MAX_FILE_SIZE = 8 * 1024 * 1024;
  var MAX_PHOTO_EDGE = 1200;
  var JPEG_QUALITY = 0.78;
  var VALID_MOODS = ["开心", "放松", "惊艳", "治愈", "充实"];

  var spots = window.XN_SPOTS || [];
  var form = document.getElementById("journalForm");
  var editor = document.getElementById("journalEditor");
  var editorTitle = document.getElementById("journalEditorTitle");
  var formStatus = document.getElementById("journalFormStatus");
  var titleInput = document.getElementById("journalTitle");
  var dateInput = document.getElementById("journalDate");
  var spotInput = document.getElementById("journalSpot");
  var textInput = document.getElementById("journalText");
  var photoInput = document.getElementById("journalPhotos");
  var charCount = document.getElementById("journalCharCount");
  var submitButton = document.getElementById("journalSubmit");
  var cancelButton = document.getElementById("journalCancel");
  var previewBox = document.getElementById("journalPhotoPreview");
  var listBox = document.getElementById("journalList");
  var countBox = document.getElementById("journalCount");
  var filterSelect = document.getElementById("journalFilter");

  if (!form || !listBox || !filterSelect) return;

  var entries = readEntries();
  var editingId = null;
  var pendingPhotos = [];
  var processingPhotos = false;
  var photoSession = 0;

  function showToast(message) {
    if (window.XNToast) {
      window.XNToast(message);
      return;
    }
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(function () { toast.classList.remove("show"); }, 2800);
  }

  function readEntries() {
    try {
      var data = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return [];
    }
  }

  function isQuotaError(err) {
    return !!err && (
      err.name === "QuotaExceededError" ||
      err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
      err.code === 22 ||
      err.code === 1014
    );
  }

  function writeEntries(nextEntries) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries));
      return true;
    } catch (err) {
      if (isQuotaError(err)) {
        showToast("照片占用空间较多，请减少照片后重试");
      } else {
        showToast("当前浏览器无法保存游记，请检查本地存储设置后重试");
      }
      return false;
    }
  }

  function today() {
    var now = new Date();
    var month = now.getMonth() + 1;
    var day = now.getDate();
    return now.getFullYear() + "-" + (month < 10 ? "0" : "") + month + "-" + (day < 10 ? "0" : "") + day;
  }

  function createId() {
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
  }

  function safePhotos(photos) {
    var result = [];
    if (!Array.isArray(photos)) return result;
    for (var i = 0; i < photos.length && result.length < MAX_PHOTOS; i++) {
      if (typeof photos[i] === "string" && /^data:image\/jpeg;base64,/i.test(photos[i])) {
        result.push(photos[i]);
      }
    }
    return result;
  }

  function spotName(id) {
    if (id === "city") return "城市漫步";
    for (var i = 0; i < spots.length; i++) {
      if (spots[i].id === id) return spots[i].name;
    }
    return "咸宁记忆";
  }

  function validSpot(id) {
    if (id === "city") return true;
    for (var i = 0; i < spots.length; i++) {
      if (spots[i].id === id) return true;
    }
    return false;
  }

  function selectedMood() {
    var moods = form.querySelectorAll('input[name="mood"]');
    for (var i = 0; i < moods.length; i++) {
      if (moods[i].checked && VALID_MOODS.indexOf(moods[i].value) >= 0) return moods[i].value;
    }
    return "开心";
  }

  function setMood(value) {
    var moods = form.querySelectorAll('input[name="mood"]');
    var matched = false;
    for (var i = 0; i < moods.length; i++) {
      moods[i].checked = moods[i].value === value;
      if (moods[i].checked) matched = true;
    }
    if (!matched && moods.length) moods[0].checked = true;
  }

  function updateCharCount() {
    var length = textInput.value.length;
    charCount.textContent = length + " / 1000";
    charCount.classList.toggle("is-near-limit", length >= 900);
  }

  function setBusy(busy) {
    processingPhotos = busy;
    submitButton.disabled = busy;
    photoInput.disabled = busy;
  }

  function scrollToEditor() {
    editor.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(function () { titleInput.focus(); }, 350);
  }

  function renderPhotoPreview() {
    previewBox.textContent = "";
    if (!pendingPhotos.length) {
      var empty = document.createElement("p");
      empty.className = "journal-photo-empty";
      empty.textContent = "尚未选择照片，也可以直接发布文字游记。";
      previewBox.appendChild(empty);
      return;
    }

    pendingPhotos.forEach(function (photo, index) {
      var item = document.createElement("div");
      item.className = "journal-preview-item";

      var image = document.createElement("img");
      image.src = photo;
      image.alt = "待保存的旅行照片 " + (index + 1);

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "journal-preview-remove";
      remove.setAttribute("aria-label", "移除第 " + (index + 1) + " 张照片");
      remove.textContent = "×";
      remove.addEventListener("click", function () {
        pendingPhotos.splice(index, 1);
        renderPhotoPreview();
      });

      item.appendChild(image);
      item.appendChild(remove);
      previewBox.appendChild(item);
    });
  }

  function compressPhoto(file, done) {
    var reader = new FileReader();

    reader.onerror = function () { done(null); };
    reader.onabort = function () { done(null); };
    reader.onload = function () {
      if (typeof reader.result !== "string") {
        done(null);
        return;
      }

      var image = new Image();
      image.onerror = function () { done(null); };
      image.onload = function () {
        try {
          var width = image.naturalWidth || image.width;
          var height = image.naturalHeight || image.height;
          if (!width || !height) {
            done(null);
            return;
          }

          var scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(width, height));
          var canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(width * scale));
          canvas.height = Math.max(1, Math.round(height * scale));

          var context = canvas.getContext("2d");
          if (!context) {
            done(null);
            return;
          }

          context.fillStyle = "#f7f1e6";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.imageSmoothingEnabled = true;
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          var dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
          done(dataUrl);
        } catch (err) {
          done(null);
        }
      };
      image.src = reader.result;
    };

    try {
      reader.readAsDataURL(file);
    } catch (err) {
      done(null);
    }
  }

  function handlePhotoSelection() {
    var files = photoInput.files;
    if (!files || !files.length) return;

    var session = ++photoSession;
    var available = MAX_PHOTOS - pendingPhotos.length;
    var candidates = [];
    var notices = [];
    var validCount = 0;
    var i;

    if (available <= 0) {
      photoInput.value = "";
      showToast("每篇游记最多保存 3 张照片，请先移除已有照片");
      return;
    }

    for (i = 0; i < files.length; i++) {
      if (!/^image\//i.test(files[i].type || "")) {
        notices.push("“" + files[i].name + "”不是图片，已跳过");
      } else if (files[i].size > MAX_FILE_SIZE) {
        notices.push("“" + files[i].name + "”超过 8MB，已跳过");
      } else {
        validCount++;
        if (candidates.length < available) candidates.push(files[i]);
      }
    }

    if (validCount > available) notices.push("最多保存 3 张照片，超出的照片已跳过");

    if (!candidates.length) {
      photoInput.value = "";
      showToast(notices.join("；") || "没有可添加的照片");
      return;
    }

    setBusy(true);
    var index = 0;

    function finish() {
      if (session !== photoSession) return;
      photoInput.value = "";
      setBusy(false);
      if (notices.length) showToast(notices.join("；"));
      else showToast("照片已压缩，可随游记一起保存");
    }

    function next() {
      if (session !== photoSession) return;
      if (index >= candidates.length || pendingPhotos.length >= MAX_PHOTOS) {
        finish();
        return;
      }

      var file = candidates[index++];
      compressPhoto(file, function (dataUrl) {
        if (session !== photoSession) return;
        if (dataUrl && pendingPhotos.length < MAX_PHOTOS) {
          pendingPhotos.push(dataUrl);
          renderPhotoPreview();
        } else if (!dataUrl) {
          notices.push("“" + file.name + "”无法读取，已跳过");
        }
        next();
      });
    }

    next();
  }

  function resetForm() {
    photoSession++;
    setBusy(false);
    editingId = null;
    pendingPhotos = [];
    form.reset();
    dateInput.value = today();
    editorTitle.textContent = "写下新游记";
    formStatus.textContent = "新游记";
    submitButton.textContent = "发布游记";
    updateCharCount();
    renderPhotoPreview();
  }

  function findEntryIndex(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) return i;
    }
    return -1;
  }

  function startEdit(id) {
    entries = readEntries();
    var index = findEntryIndex(entries, id);
    if (index < 0) {
      showToast("这篇游记已不存在，请刷新后重试");
      renderList();
      return;
    }

    var entry = entries[index];
    photoSession++;
    setBusy(false);
    editingId = String(entry.id);
    titleInput.value = String(entry.title || "");
    dateInput.value = String(entry.date || today());
    spotInput.value = validSpot(entry.spotId) ? entry.spotId : "city";
    textInput.value = String(entry.text || "");
    setMood(entry.mood);
    pendingPhotos = safePhotos(entry.photos);
    photoInput.value = "";

    editorTitle.textContent = "编辑这篇游记";
    formStatus.textContent = "正在编辑";
    submitButton.textContent = "保存修改";
    updateCharCount();
    renderPhotoPreview();
    scrollToEditor();
  }

  function deleteEntry(id) {
    entries = readEntries();
    var index = findEntryIndex(entries, id);
    if (index < 0) {
      renderList();
      return;
    }

    var title = String(entries[index].title || "无题");
    if (!window.confirm("确定删除《" + title + "》吗？此操作不可恢复。")) return;

    var nextEntries = entries.slice();
    nextEntries.splice(index, 1);
    if (!writeEntries(nextEntries)) return;

    if (editingId === String(id)) resetForm();
    entries = nextEntries;
    renderList();
    showToast("游记已删除");
  }

  function createEmptyState(hasEntries) {
    var empty = document.createElement("div");
    empty.className = "journal-empty";

    var mark = document.createElement("span");
    mark.className = "journal-empty-mark";
    mark.textContent = "记";

    var heading = document.createElement("h3");
    heading.textContent = hasEntries ? "这个景点还没有游记" : "第一篇游记，从这里开始";

    var text = document.createElement("p");
    text.textContent = hasEntries
      ? "换一个景点筛选，或把这个景点的风景与心情写下来。无需照片也可以发布。"
      : "在左侧写下标题和正文，就能留下第一段咸宁记忆。内容仅保存在当前浏览器。";

    var button = document.createElement("button");
    button.type = "button";
    button.textContent = hasEntries ? "记录这个景点 →" : "写第一篇游记 →";
    button.addEventListener("click", function () {
      if (hasEntries && filterSelect.value !== "all") spotInput.value = filterSelect.value;
      scrollToEditor();
    });

    empty.appendChild(mark);
    empty.appendChild(heading);
    empty.appendChild(text);
    empty.appendChild(button);
    return empty;
  }

  function createCard(entry) {
    var card = document.createElement("article");
    card.className = "journal-card";

    var top = document.createElement("div");
    top.className = "journal-card-top";

    var spot = document.createElement("span");
    spot.className = "journal-card-spot";
    spot.textContent = spotName(entry.spotId);

    var date = document.createElement("time");
    date.className = "journal-card-date";
    date.dateTime = String(entry.date || "");
    date.textContent = String(entry.date || "未填写日期");

    top.appendChild(spot);
    top.appendChild(date);

    var title = document.createElement("h3");
    title.textContent = String(entry.title || "无题");

    var mood = document.createElement("span");
    mood.className = "journal-card-mood";
    mood.textContent = "心情 · " + (VALID_MOODS.indexOf(entry.mood) >= 0 ? entry.mood : "开心");

    var text = document.createElement("p");
    text.className = "journal-card-text";
    text.textContent = String(entry.text || "");

    card.appendChild(top);
    card.appendChild(title);
    card.appendChild(mood);
    card.appendChild(text);

    var photos = safePhotos(entry.photos);
    if (photos.length) {
      var photoGrid = document.createElement("div");
      photoGrid.className = "journal-photos" + (photos.length === 1 ? " is-single" : photos.length === 2 ? " is-two" : "");
      photos.forEach(function (photo, index) {
        var image = document.createElement("img");
        image.src = photo;
        image.alt = "游记旅行照片 " + (index + 1);
        image.loading = "lazy";
        photoGrid.appendChild(image);
      });
      card.appendChild(photoGrid);
    }

    var actions = document.createElement("div");
    actions.className = "journal-card-actions";

    var edit = document.createElement("button");
    edit.type = "button";
    edit.className = "journal-edit";
    edit.textContent = "编辑";
    edit.addEventListener("click", function () { startEdit(entry.id); });

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "journal-delete";
    remove.textContent = "删除";
    remove.addEventListener("click", function () { deleteEntry(entry.id); });

    actions.appendChild(edit);
    actions.appendChild(remove);
    card.appendChild(actions);
    return card;
  }

  function renderList() {
    var sorted = entries.slice().sort(function (a, b) {
      return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    });
    var filter = filterSelect.value;
    var visible = [];

    for (var i = 0; i < sorted.length; i++) {
      if (filter === "all" || sorted[i].spotId === filter) visible.push(sorted[i]);
    }

    countBox.textContent = filter === "all"
      ? "共 " + sorted.length + " 篇 / 最多 " + MAX_ENTRIES + " 篇"
      : "“" + spotName(filter) + "”共 " + visible.length + " 篇";

    listBox.textContent = "";
    if (!visible.length) {
      listBox.appendChild(createEmptyState(sorted.length > 0));
      return;
    }

    visible.forEach(function (entry) {
      listBox.appendChild(createCard(entry));
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (processingPhotos) {
      showToast("照片正在压缩，请稍候再保存");
      return;
    }

    var title = titleInput.value.trim();
    var text = textInput.value.trim();
    var date = dateInput.value;
    var spotId = validSpot(spotInput.value) ? spotInput.value : "city";

    if (!title) {
      showToast("请填写游记标题");
      titleInput.focus();
      return;
    }
    if (!date) {
      showToast("请选择旅行日期");
      dateInput.focus();
      return;
    }
    if (!text) {
      showToast("请写下游记正文");
      textInput.focus();
      return;
    }
    if (text.length > 1000) {
      showToast("正文最多 1000 字，请适当删减");
      textInput.focus();
      return;
    }

    var currentEntries = readEntries();
    var isEditing = editingId !== null;
    var editIndex = isEditing ? findEntryIndex(currentEntries, editingId) : -1;

    if (isEditing && editIndex < 0) {
      showToast("原游记已不存在，请取消后重新发布");
      return;
    }
    if (!isEditing && currentEntries.length >= MAX_ENTRIES) {
      showToast("最多保存 20 篇游记，请先删除一篇旧游记");
      return;
    }

    var oldEntry = isEditing ? currentEntries[editIndex] : null;
    var record = {
      id: oldEntry ? oldEntry.id : createId(),
      createdAt: oldEntry ? oldEntry.createdAt : Date.now(),
      title: title,
      date: date,
      spotId: spotId,
      mood: selectedMood(),
      text: text,
      photos: pendingPhotos.slice(0, MAX_PHOTOS)
    };

    var nextEntries;
    if (isEditing) {
      nextEntries = currentEntries.slice();
      nextEntries[editIndex] = record;
    } else {
      nextEntries = [record].concat(currentEntries).slice(0, MAX_ENTRIES);
    }

    if (!writeEntries(nextEntries)) return;

    entries = nextEntries;
    renderList();
    resetForm();
    showToast(isEditing ? "游记修改已保存" : "游记已发布，刷新页面也会保留");
  });

  cancelButton.addEventListener("click", function () {
    resetForm();
    showToast("表单已清空");
  });
  textInput.addEventListener("input", updateCharCount);
  photoInput.addEventListener("change", handlePhotoSelection);
  filterSelect.addEventListener("change", renderList);

  dateInput.value = today();
  updateCharCount();
  renderPhotoPreview();
  renderList();
})();
