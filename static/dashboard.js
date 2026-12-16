document.addEventListener("DOMContentLoaded", () => {
  const dashShell = document.getElementById("dashShell");
  const sidebarToggleBtn = document.getElementById("sidebarToggleBtn");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const pageTitle = document.getElementById("pageTitle");

  const navItems = document.querySelectorAll(".nav-item");
  const categoryChips = document.querySelectorAll(".category-chip");
  const searchInput = document.getElementById("searchInput");
  const notesGrid = document.getElementById("notesGrid");
  const emptyState = document.getElementById("emptyState");

  const notifBtn = document.getElementById("notifBtn");
  const notifPopover = document.getElementById("notifPopover");
  const notifList = document.getElementById("notifList");
  const markReadBtn = document.getElementById("markReadBtn");

  const createModal = document.getElementById("createModal");
  const openCreateModalBtn = document.getElementById("openCreateModalBtn");
  const quickCreateBtn = document.getElementById("quickCreateBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const cancelModalBtn = document.getElementById("cancelModalBtn");
  const createNoteForm = document.getElementById("createNoteForm");

  const deleteModal = document.getElementById("deleteModal");
  const deleteNoteName = document.getElementById("deleteNoteName");
  const deleteNoteForm = document.getElementById("deleteNoteForm");
  const closeDeleteModalBtn = document.getElementById("closeDeleteModalBtn");
  const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");

  const quickAllBtn = document.getElementById("quickAllBtn");
  const quickFavBtn = document.getElementById("quickFavBtn");
  const resetFilterBtn = document.getElementById("resetFilterBtn");
  const viewAllNotesLink = document.getElementById("viewAllNotesLink");

  const welcomeSection = document.getElementById("welcomeSection");
  const statsSection = document.getElementById("statsSection");
  const categoriesSection = document.getElementById("categoriesSection");
  const notesSection = document.getElementById("notesSection");
  const settingsSection = document.getElementById("settingsSection");
  const subViewHeader = document.getElementById("subViewHeader");
  const subViewTitle = document.getElementById("subViewTitle");
  const subViewSubtitle = document.getElementById("subViewSubtitle");
  const subViewCreateBtn = document.getElementById("subViewCreateBtn");
  const recentNotesHeading = document.getElementById("recentNotesHeading");
  const openSettingsUserBtn = document.getElementById("openSettingsUserBtn");

  const viewModal = document.getElementById("viewModal");
  const viewNoteCategory = document.getElementById("viewNoteCategory");
  const viewNoteDate = document.getElementById("viewNoteDate");
  const viewNoteTitle = document.getElementById("viewNoteTitle");
  const viewNoteContent = document.getElementById("viewNoteContent");
  const viewFavBtn = document.getElementById("viewFavBtn");
  const viewFavText = document.getElementById("viewFavText");
  const viewCopyBtn = document.getElementById("viewCopyBtn");
  const viewCopyText = document.getElementById("viewCopyText");
  const viewEditBtn = document.getElementById("viewEditBtn");
  const closeViewModalBtn = document.getElementById("closeViewModalBtn");
  const closeViewBtn = document.getElementById("closeViewBtn");

  let activeReadCard = null;

  let activeCategory = "all";
  let onlyFavorites = false;
  let showHidden = false;
  let activeSection = "Dashboard";

  // Sidebar collapse (desktop) & drawer (mobile)
  function toggleSidebar() {
    if (window.innerWidth <= 860) {
      dashShell.classList.toggle("is-mobile-open");
    } else {
      dashShell.classList.toggle("is-collapsed");
    }
  }

  function closeMobileSidebar() {
    dashShell.classList.remove("is-mobile-open");
  }

  sidebarToggleBtn.addEventListener("click", toggleSidebar);
  sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
  sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  // Navigation active states & distinct view switching
  function setActiveNav(targetItem) {
    navItems.forEach((item) => item.classList.remove("active"));
    targetItem.classList.add("active");
    const section = targetItem.dataset.section || "Dashboard";
    activeSection = section;
    pageTitle.textContent = section;

    if (section === "Dashboard") {
      welcomeSection.hidden = false;
      statsSection.hidden = false;
      categoriesSection.hidden = false;
      notesSection.hidden = false;
      settingsSection.hidden = true;
      subViewHeader.hidden = true;
      subViewCreateBtn.hidden = false;
      viewAllNotesLink.hidden = false;
      recentNotesHeading.textContent = "Recent Notes";
      onlyFavorites = false;
      showHidden = false;
      setActiveCategory("all");
    } else if (section === "All Notes") {
      welcomeSection.hidden = true;
      statsSection.hidden = true;
      categoriesSection.hidden = false;
      notesSection.hidden = false;
      settingsSection.hidden = true;
      subViewHeader.hidden = false;
      subViewCreateBtn.hidden = false;
      subViewTitle.textContent = "All Notes";
      subViewSubtitle.textContent = "Browse, search, and filter every note in your workspace.";
      viewAllNotesLink.hidden = true;
      recentNotesHeading.textContent = "All Saved Notes";
      onlyFavorites = false;
      showHidden = false;
      setActiveCategory("all");
    } else if (section === "Favorites") {
      welcomeSection.hidden = true;
      statsSection.hidden = true;
      categoriesSection.hidden = true;
      notesSection.hidden = false;
      settingsSection.hidden = true;
      subViewHeader.hidden = false;
      subViewCreateBtn.hidden = false;
      subViewTitle.textContent = "Favorites";
      subViewSubtitle.textContent = "Your starred notes for quick access.";
      viewAllNotesLink.hidden = true;
      recentNotesHeading.textContent = "Starred Notes";
      onlyFavorites = true;
      showHidden = false;
      filterNotes();
    } else if (section === "Categories") {
      welcomeSection.hidden = true;
      statsSection.hidden = true;
      categoriesSection.hidden = false;
      notesSection.hidden = false;
      settingsSection.hidden = true;
      subViewHeader.hidden = false;
      subViewCreateBtn.hidden = false;
      subViewTitle.textContent = "Categories";
      subViewSubtitle.textContent = "Select a topic below to filter your notes.";
      viewAllNotesLink.hidden = true;
      recentNotesHeading.textContent = "Notes by Category";
      onlyFavorites = false;
      showHidden = false;
      filterNotes();
    } else if (section === "Hidden") {
      welcomeSection.hidden = true;
      statsSection.hidden = true;
      categoriesSection.hidden = true;
      notesSection.hidden = false;
      settingsSection.hidden = true;
      subViewHeader.hidden = false;
      subViewCreateBtn.hidden = false;
      subViewTitle.textContent = "Hidden Notes";
      subViewSubtitle.textContent = "Notes you hid from view. Restore them anytime.";
      viewAllNotesLink.hidden = true;
      recentNotesHeading.textContent = "Hidden Notes";
      onlyFavorites = false;
      showHidden = true;
      filterNotes();
    } else if (section === "Settings") {
      welcomeSection.hidden = true;
      statsSection.hidden = true;
      categoriesSection.hidden = true;
      notesSection.hidden = true;
      settingsSection.hidden = false;
      subViewHeader.hidden = false;
      subViewCreateBtn.hidden = true;
      subViewTitle.textContent = "Account Settings";
      subViewSubtitle.textContent = "Manage your profile username and account password.";
    }

    const href = targetItem.getAttribute("href");
    if (href && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", href);
    }

    closeMobileSidebar();
  }

  navItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      setActiveNav(item);
    });
  });

  // Category filtering
  function setActiveCategory(category) {
    activeCategory = category;
    categoryChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.category === category);
    });
    filterNotes();
  }

  categoryChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      onlyFavorites = false;
      setActiveCategory(chip.dataset.category);
    });
  });

  resetFilterBtn.addEventListener("click", () => {
    onlyFavorites = false;
    searchInput.value = "";
    setActiveCategory("all");
  });

  quickAllBtn.addEventListener("click", () => {
    onlyFavorites = false;
    setActiveCategory("all");
    const allNav = document.querySelector('.nav-item[data-section="All Notes"]');
    if (allNav) setActiveNav(allNav);
  });

  quickFavBtn.addEventListener("click", () => {
    const favNav = document.querySelector('.nav-item[data-section="Favorites"]');
    if (favNav) setActiveNav(favNav);
  });

  viewAllNotesLink.addEventListener("click", (e) => {
    e.preventDefault();
    quickAllBtn.click();
  });

  // Search & Filter Notes
  function filterNotes() {
    const query = searchInput.value.trim().toLowerCase();
    const cards = notesGrid.querySelectorAll(".note-card");
    let visibleCount = 0;
    const isOverviewCap =
      activeSection === "Dashboard" && activeCategory === "all" && !onlyFavorites && !showHidden && !query;

    cards.forEach((card) => {
      const title = card.querySelector(".note-title").textContent.toLowerCase();
      const preview = card.querySelector(".note-preview").textContent.toLowerCase();
      const category = card.dataset.category;
      const isFav = card.dataset.favorite === "true";
      const isArchived = card.dataset.archived === "true";

      const matchesHidden = showHidden ? isArchived : !isArchived;
      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const matchesFav = !onlyFavorites || isFav;
      const matchesSearch = !query || title.includes(query) || preview.includes(query);

      let show = matchesHidden && matchesCategory && matchesFav && matchesSearch;
      if (show && isOverviewCap && visibleCount >= 6) {
        show = false;
      }

      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (visibleCount === 0) {
      if (showHidden) {
        emptyState.textContent = "No hidden notes yet. Notes you hide from view will appear here.";
      } else if (onlyFavorites) {
        emptyState.textContent = "No starred notes yet. Click the star icon on any note to favorite it.";
      } else if (query || activeCategory !== "all") {
        emptyState.textContent = "No matching notes found. Try clearing your search or selecting another category.";
      } else {
        emptyState.innerHTML = 'No notes yet. Click <strong>Create New Note</strong> to add your first note.';
      }
    }

    emptyState.hidden = visibleCount > 0;
  }

  searchInput.addEventListener("input", filterNotes);

  // Notifications popover
  notifBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeAllMenus();
    const isHidden = notifPopover.hidden;
    notifPopover.hidden = !isHidden;
    notifBtn.setAttribute("aria-expanded", String(isHidden));
  });

  notifPopover.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  if (markReadBtn) {
    markReadBtn.addEventListener("click", () => {
      const dot = notifBtn.querySelector(".notif-dot");
      if (dot) dot.hidden = true;
      if (notifList) {
        notifList.innerHTML = '<div class="notif-empty">All caught up. No unread notifications.</div>';
      }
      markReadBtn.hidden = true;
    });
  }

  // Note card favorite toggle & 3-dot dropdowns (event delegation)
  function closeAllMenus() {
    document.querySelectorAll(".note-menu").forEach((menu) => {
      menu.hidden = true;
    });
    document.querySelectorAll(".menu-trigger").forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  async function toggleFavorite(card) {
    const noteId = card.dataset.noteId;
    if (!noteId) return;

    try {
      const response = await fetch(`/notes/${noteId}/favorite`, {
        method: "POST",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });
      if (!response.ok) return;

      const data = await response.json();
      const nextFav = Boolean(data.is_favorite);
      card.dataset.favorite = String(nextFav);

      const favBtn = card.querySelector(".fav-btn");
      const svg = favBtn.querySelector("svg");
      favBtn.classList.toggle("is-favorite", nextFav);
      favBtn.setAttribute("aria-pressed", String(nextFav));
      svg.setAttribute("fill", nextFav ? "currentColor" : "none");

      const favCount = String(
        notesGrid.querySelectorAll('.note-card[data-favorite="true"][data-archived="false"]').length
      );
      const statFavEl = document.getElementById("statFavorites");
      if (statFavEl) statFavEl.textContent = favCount;

      const navFavBadge = document.getElementById("navFavBadge");
      if (navFavBadge) navFavBadge.textContent = favCount;

      filterNotes();
    } catch (err) {
      console.error("Failed to update favorite:", err);
    }
  }

  const COPY_ICON_SVG = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
  `;

  const CHECK_ICON_SVG = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  `;

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    document.body.removeChild(helper);
  }

  async function handleCopyCard(card, triggerBtn) {
    const content = card ? card.dataset.content || "" : "";
    if (!content) return;

    try {
      await copyTextToClipboard(content);
      const copyBtn = triggerBtn && triggerBtn.classList.contains("copy-btn")
        ? triggerBtn
        : card.querySelector(".copy-btn");

      if (copyBtn) {
        copyBtn.classList.add("is-copied");
        copyBtn.innerHTML = CHECK_ICON_SVG;
        copyBtn.setAttribute("title", "Copied!");
        setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          copyBtn.innerHTML = COPY_ICON_SVG;
          copyBtn.setAttribute("title", "Copy note text");
        }, 1600);
      }
    } catch (err) {
      console.error("Failed to copy note text:", err);
    }
  }

  notesGrid.addEventListener("click", (e) => {
    const copyBtn = e.target.closest(".copy-btn");
    if (copyBtn) {
      handleCopyCard(copyBtn.closest(".note-card"), copyBtn);
      return;
    }

    const favBtn = e.target.closest(".fav-btn");
    if (favBtn) {
      toggleFavorite(favBtn.closest(".note-card"));
      return;
    }

    const trigger = e.target.closest(".menu-trigger");
    if (trigger) {
      e.stopPropagation();
      const menu = trigger.nextElementSibling;
      const willOpen = menu.hidden;
      closeAllMenus();
      menu.hidden = !willOpen;
      trigger.setAttribute("aria-expanded", String(willOpen));
      return;
    }

    const menuRead = e.target.closest(".menu-read");
    if (menuRead) {
      openViewModal(menuRead.closest(".note-card"));
      closeAllMenus();
      return;
    }

    const menuCopy = e.target.closest(".menu-copy");
    if (menuCopy) {
      handleCopyCard(menuCopy.closest(".note-card"));
      closeAllMenus();
      return;
    }

    const menuEdit = e.target.closest(".menu-edit");
    if (menuEdit) {
      openEditModal(menuEdit.closest(".note-card"));
      closeAllMenus();
      return;
    }

    const menuDelete = e.target.closest(".menu-delete");
    if (menuDelete) {
      openDeleteModal(menuDelete.closest(".note-card"));
      closeAllMenus();
      return;
    }

    const menuFav = e.target.closest(".menu-fav");
    if (menuFav) {
      toggleFavorite(menuFav.closest(".note-card"));
      closeAllMenus();
      return;
    }

    const card = e.target.closest(".note-card");
    if (card && !e.target.closest(".note-actions")) {
      closeAllMenus();
      openViewModal(card);
    }
  });

  notesGrid.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.classList.contains("note-card")) {
      openViewModal(e.target);
    }
  });

  document.addEventListener("click", () => {
    closeAllMenus();
    notifPopover.hidden = true;
    notifBtn.setAttribute("aria-expanded", "false");
  });

  // Create / Edit Note Modal
  const modalTitleEl = document.getElementById("modalTitle");
  const modalSubmitBtn = createNoteForm.querySelector('button[type="submit"]');
  const createActionUrl = createNoteForm.getAttribute("action");

  function openModal() {
    modalTitleEl.textContent = "Create New Note";
    modalSubmitBtn.textContent = "Save Note";
    createNoteForm.setAttribute("action", createActionUrl);
    createNoteForm.reset();
    createModal.hidden = false;
    document.getElementById("noteTitle").focus();
  }

  function openEditModal(card) {
    const noteId = card.dataset.noteId;
    if (!noteId) return;

    modalTitleEl.textContent = "Edit Note";
    modalSubmitBtn.textContent = "Update Note";
    createNoteForm.setAttribute("action", `/notes/${noteId}/edit`);

    document.getElementById("noteTitle").value = card.dataset.title || "";
    document.getElementById("noteCategory").value = card.dataset.category || "Others";
    document.getElementById("noteContent").value = card.dataset.content || "";

    createModal.hidden = false;
    document.getElementById("noteTitle").focus();
  }

  function closeModal() {
    createModal.hidden = true;
    createNoteForm.reset();
  }

  function syncViewFavButton(isFav) {
    if (!viewFavBtn) return;
    viewFavBtn.classList.toggle("is-favorite", isFav);
    const svg = viewFavBtn.querySelector("svg");
    if (svg) svg.setAttribute("fill", isFav ? "currentColor" : "none");
    if (viewFavText) viewFavText.textContent = isFav ? "Favorited" : "Favorite";
  }

  function openViewModal(card) {
    if (!card || !viewModal) return;
    activeReadCard = card;

    const category = card.dataset.category || "Others";
    viewNoteCategory.textContent = category;
    viewNoteCategory.className = `note-badge badge-${category.toLowerCase()}`;
    viewNoteDate.textContent = card.dataset.created || "";
    viewNoteTitle.textContent = card.dataset.title || "";
    viewNoteContent.textContent = card.dataset.content || "";
    syncViewFavButton(card.dataset.favorite === "true");

    viewModal.hidden = false;
    closeViewBtn.focus();
  }

  function closeViewModal() {
    if (viewModal) viewModal.hidden = true;
    activeReadCard = null;
  }

  if (closeViewModalBtn) closeViewModalBtn.addEventListener("click", closeViewModal);
  if (closeViewBtn) closeViewBtn.addEventListener("click", closeViewModal);
  if (viewModal) {
    viewModal.addEventListener("click", (e) => {
      if (e.target === viewModal) closeViewModal();
    });
  }

  if (viewEditBtn) {
    viewEditBtn.addEventListener("click", () => {
      const card = activeReadCard;
      closeViewModal();
      if (card) openEditModal(card);
    });
  }

  if (viewFavBtn) {
    viewFavBtn.addEventListener("click", async () => {
      if (!activeReadCard) return;
      await toggleFavorite(activeReadCard);
      syncViewFavButton(activeReadCard.dataset.favorite === "true");
    });
  }

  if (viewCopyBtn) {
    viewCopyBtn.addEventListener("click", async () => {
      if (!activeReadCard) return;
      const content = activeReadCard.dataset.content || "";
      if (!content) return;
      try {
        await copyTextToClipboard(content);
        viewCopyBtn.classList.add("is-copied");
        if (viewCopyText) viewCopyText.textContent = "Copied!";
        setTimeout(() => {
          viewCopyBtn.classList.remove("is-copied");
          if (viewCopyText) viewCopyText.textContent = "Copy Text";
        }, 1600);
      } catch (err) {
        console.error("Failed to copy note text:", err);
      }
    });
  }

  if (openSettingsUserBtn) {
    openSettingsUserBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const settingsNav = document.querySelector('.nav-item[data-section="Settings"]');
      if (settingsNav) setActiveNav(settingsNav);
    });
  }

  document.querySelectorAll(".alert-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      const alertEl = btn.closest(".alert");
      if (alertEl) alertEl.remove();
    });
  });

  function openDeleteModal(card) {
    const noteId = card.dataset.noteId;
    if (!noteId || !deleteModal) return;

    deleteNoteName.textContent = `"${card.dataset.title || "this note"}"`;
    deleteNoteForm.setAttribute("action", `/notes/${noteId}/delete`);
    deleteModal.hidden = false;
    cancelDeleteBtn.focus();
  }

  function closeDeleteModal() {
    if (deleteModal) deleteModal.hidden = true;
  }

  if (closeDeleteModalBtn) closeDeleteModalBtn.addEventListener("click", closeDeleteModal);
  if (cancelDeleteBtn) cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  if (deleteModal) {
    deleteModal.addEventListener("click", (e) => {
      if (e.target === deleteModal) closeDeleteModal();
    });
  }

  openCreateModalBtn.addEventListener("click", openModal);
  quickCreateBtn.addEventListener("click", openModal);
  if (subViewCreateBtn) subViewCreateBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  cancelModalBtn.addEventListener("click", closeModal);

  // Staggered entrance animation for note cards
  notesGrid.querySelectorAll(".note-card").forEach((card, idx) => {
    card.style.animationDelay = `${Math.min(idx * 45, 240)}ms`;
  });

  // Sync initial view if backend rendered a specific active_view
  const initialActiveNav = document.querySelector(".nav-item.active");
  if (initialActiveNav && initialActiveNav.dataset.section !== "Dashboard") {
    setActiveNav(initialActiveNav);
  }

  createModal.addEventListener("click", (e) => {
    if (e.target === createModal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMobileSidebar();
      closeAllMenus();
      notifPopover.hidden = true;
      notifBtn.setAttribute("aria-expanded", "false");
      if (!createModal.hidden) closeModal();
      if (viewModal && !viewModal.hidden) closeViewModal();
      if (deleteModal && !deleteModal.hidden) closeDeleteModal();
    }
  });
});
