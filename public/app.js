const form = document.getElementById('feedbackForm');
const feedbackList = document.getElementById('feedbackList');
const feedbackCount = document.getElementById('feedbackCount');
const formMessage = document.getElementById('formMessage');
const refreshBtn = document.getElementById('refreshBtn');
const template = document.getElementById('feedbackCardTemplate');

function setMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.style.color = isError ? '#b42318' : '#5d687b';
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function escapeText(value) {
  return value ?? '';
}

function renderEmptyState() {
  feedbackList.innerHTML = '<div class="empty-state">No feedback has been submitted yet.</div>';
  feedbackCount.textContent = '0';
}

function renderFeedback(items) {
  feedbackList.innerHTML = '';
  feedbackCount.textContent = String(items.length);

  if (!items.length) {
    renderEmptyState();
    return;
  }

  for (const item of items) {
    const card = template.content.firstElementChild.cloneNode(true);

    card.querySelector('.student-name').textContent = escapeText(item.studentName);
    card.querySelector('.course-name').textContent = escapeText(item.courseName);
    card.querySelector('.rating-pill').textContent = `Rating ${item.rating}/5`;
    card.querySelector('.comments').textContent = item.comments ? item.comments : 'No comments provided.';
    card.querySelector('.created-at').textContent = formatDate(item.createdAt || Date.now());

    const deleteButton = card.querySelector('.delete-btn');
    deleteButton.addEventListener('click', async () => {
      const confirmed = window.confirm(`Delete feedback from ${item.studentName}?`);
      if (!confirmed) return;

      try {
        const response = await fetch(`/feedback/${item._id}`, { method: 'DELETE' });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to delete feedback');
        }

        setMessage(data.message || 'Feedback deleted successfully.');
        await loadFeedback();
      } catch (error) {
        setMessage(error.message, true);
      }
    });

    feedbackList.appendChild(card);
  }
}

async function loadFeedback() {
  try {
    const response = await fetch('/feedback');
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to load feedback');
    }

    renderFeedback(Array.isArray(data) ? data : []);
  } catch (error) {
    feedbackList.innerHTML = `<div class="empty-state">${error.message}</div>`;
    feedbackCount.textContent = '0';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage('Saving feedback...');

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const response = await fetch('/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        studentName: payload.studentName.trim(),
        courseName: payload.courseName.trim(),
        rating: Number(payload.rating),
        comments: payload.comments.trim()
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to save feedback');
    }

    form.reset();
    setMessage('Feedback saved successfully.');
    await loadFeedback();
  } catch (error) {
    setMessage(error.message, true);
  }
});

refreshBtn.addEventListener('click', loadFeedback);

loadFeedback();