const defaultPosts = [
  {
    platform: "X",
    author: "@PolicyPulse",
    content:
      "Every feed suddenly looks like election night again. Three clips, one slogan, and a hundred reposts later, a fringe talking point is everywhere.",
    topic: "Elections",
    engagement: 58200,
    signal: "High repost velocity",
    actuallyAmplified: true,
    explanation:
      "This post was amplified: its reach pattern shows repeated resurfacing and unusually fast cross-network reposting around an election topic."
  },
  {
    platform: "Instagram",
    author: "@cityvoices.media",
    content:
      "A polished carousel about public safety is drawing massive reach far outside the creator's follower base, with comment prompts pushing outrage and identity conflict.",
    topic: "Public Safety",
    engagement: 34100,
    signal: "Suggested beyond followers",
    actuallyAmplified: true,
    explanation:
      "This post was amplified: recommendation systems pushed it well beyond the creator's base while engagement prompts intensified political reaction."
  },
  {
    platform: "X",
    author: "@CampusSignal",
    content:
      "Posts about student protest footage are being stitched into a nonstop stream, keeping one polarizing frame at the top of the timeline all day.",
    topic: "Protest",
    engagement: 46700,
    signal: "Persistent feed resurfacing",
    actuallyAmplified: true,
    explanation:
      "This post was amplified: the same protest framing kept reappearing in feeds, a strong sign of platform-level ranking support."
  },
  {
    platform: "Instagram",
    author: "@civic.watch",
    content:
      "A reel on voting rules uses urgent music, countdown graphics, and alarm-heavy captions. It is spreading quickly despite limited sourcing and vague claims.",
    topic: "Voting Access",
    engagement: 28900,
    signal: "Emotional urgency cues",
    actuallyAmplified: true,
    explanation:
      "This post was amplified: urgency cues and recommendation spread helped it travel farther than a normal follower-only post."
  },
  {
    platform: "X",
    author: "@DailyMetroWire",
    content:
      "An ordinary local budget thread gets modest attention and mostly reaches users already following city government accounts.",
    topic: "Local Policy",
    engagement: 2400,
    signal: "Mostly follower network",
    actuallyAmplified: false,
    explanation:
      "This post was not amplified: distribution stayed modest and mostly within an expected local-policy follower network."
  },
  {
    platform: "Instagram",
    author: "@mutualaid.block",
    content:
      "A neighborhood mutual aid post circulates steadily among community groups but shows little evidence of platform-wide recommendation bursts.",
    topic: "Community Support",
    engagement: 1700,
    signal: "Organic community spread",
    actuallyAmplified: false,
    explanation:
      "This post was not amplified: it circulated through community sharing without the burst pattern typical of algorithmic boosting."
  }
];

const state = {
  posts: defaultPosts,
  currentIndex: 0,
  reviewed: 0,
  correct: 0,
  actualAmplified: 0,
  topicTotals: {}
};

const elements = {
  startTour: document.getElementById("start-tour"),
  postPosition: document.getElementById("post-position"),
  platformTag: document.getElementById("platform-tag"),
  postAuthor: document.getElementById("post-author"),
  postBody: document.getElementById("post-body"),
  postTopic: document.getElementById("post-topic"),
  postSignal: document.getElementById("post-signal"),
  engagementChip: document.getElementById("engagement-chip"),
  amplifiedButton: document.getElementById("amplified-button"),
  organicButton: document.getElementById("organic-button"),
  answerPanel: document.getElementById("answer-panel"),
  answerTitle: document.getElementById("answer-title"),
  answerCopy: document.getElementById("answer-copy"),
  nextButton: document.getElementById("next-button"),
  reviewedCount: document.getElementById("reviewed-count"),
  correctCount: document.getElementById("correct-count"),
  actualAmplifiedCount: document.getElementById("actual-amplified-count"),
  accuracyRate: document.getElementById("accuracy-rate"),
  correctBar: document.getElementById("correct-bar"),
  missedBar: document.getElementById("missed-bar"),
  correctLabel: document.getElementById("correct-label"),
  missedLabel: document.getElementById("missed-label"),
  topicChart: document.getElementById("topic-chart"),
  postCard: document.getElementById("post-card"),
  datasetUpload: document.getElementById("dataset-upload")
};

function formatEngagement(value) {
  return `${new Intl.NumberFormat("en-US").format(value)} engagements`;
}

function clampPercent(value) {
  return Math.max(0, Math.min(100, value));
}

function renderPost() {
  const post = state.posts[state.currentIndex];

  elements.postPosition.textContent = `Post ${state.currentIndex + 1} of ${state.posts.length}`;
  elements.platformTag.textContent = post.platform;
  elements.postAuthor.textContent = post.author;
  elements.postBody.textContent = post.content;
  elements.postTopic.textContent = post.topic;
  elements.postSignal.textContent = post.signal;
  elements.engagementChip.textContent = formatEngagement(post.engagement);
  elements.answerPanel.className = "answer-panel";
  elements.answerTitle.textContent = "Make a guess to reveal the result.";
  elements.answerCopy.textContent =
    "The exhibit will show whether the post was actually boosted and why.";
  elements.nextButton.hidden = true;
  elements.amplifiedButton.disabled = false;
  elements.organicButton.disabled = false;

  elements.postCard.classList.remove("flash");
  window.requestAnimationFrame(() => {
    elements.postCard.classList.add("flash");
  });
}

function renderDashboard() {
  const reviewed = state.reviewed;
  const accuracyPercent = reviewed === 0 ? 0 : Math.round((state.correct / reviewed) * 100);
  const missedPercent = reviewed === 0 ? 0 : 100 - accuracyPercent;

  elements.reviewedCount.textContent = state.reviewed;
  elements.correctCount.textContent = state.correct;
  elements.actualAmplifiedCount.textContent = state.actualAmplified;
  elements.accuracyRate.textContent = `${accuracyPercent}%`;
  elements.correctBar.style.width = `${clampPercent(accuracyPercent)}%`;
  elements.missedBar.style.width = `${clampPercent(missedPercent)}%`;
  elements.correctLabel.textContent = `Correct ${accuracyPercent}%`;
  elements.missedLabel.textContent = `Missed ${missedPercent}%`;

  renderTopicChart();
}

function renderTopicChart() {
  const topics = Object.entries(state.topicTotals)
    .sort(([, left], [, right]) => right - left)
    .slice(0, 5);

  if (topics.length === 0) {
    elements.topicChart.innerHTML =
      "<p>No amplified answers revealed yet. Start guessing to populate the chart.</p>";
    return;
  }

  const maxValue = topics[0][1];

  elements.topicChart.innerHTML = topics
    .map(([topic, value]) => {
      const width = maxValue === 0 ? 0 : Math.round((value / maxValue) * 100);

      return `
        <div class="topic-row">
          <span class="topic-label">${topic}</span>
          <div class="topic-track">
            <div class="topic-fill" style="width: ${width}%"></div>
          </div>
          <span class="topic-value">${value}</span>
        </div>
      `;
    })
    .join("");
}

function cyclePost() {
  state.currentIndex = (state.currentIndex + 1) % state.posts.length;
  renderPost();
}

function classifyPost(guessedAmplified) {
  const currentPost = state.posts[state.currentIndex];
  const isCorrect = guessedAmplified === currentPost.actuallyAmplified;

  state.reviewed += 1;

  if (isCorrect) {
    state.correct += 1;
  }

  if (currentPost.actuallyAmplified) {
    state.actualAmplified += 1;
    state.topicTotals[currentPost.topic] = (state.topicTotals[currentPost.topic] || 0) + 1;
  }

  revealAnswer(currentPost, guessedAmplified, isCorrect);
  renderDashboard();
}

function revealAnswer(post, guessedAmplified, isCorrect) {
  const guessedLabel = guessedAmplified ? "amplified" : "not amplified";
  const actualLabel = post.actuallyAmplified ? "Amplified" : "Not amplified";

  elements.answerPanel.className = `answer-panel ${isCorrect ? "correct" : "incorrect"}`;
  elements.answerTitle.textContent = isCorrect
    ? `Correct: this post was ${actualLabel.toLowerCase()}.`
    : `Not quite: you guessed ${guessedLabel}, but this post was ${actualLabel.toLowerCase()}.`;
  elements.answerCopy.textContent = post.explanation;
  elements.nextButton.hidden = false;
  elements.amplifiedButton.disabled = true;
  elements.organicButton.disabled = true;
}

function sanitizeImportedPosts(input) {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .map((item) => ({
      platform: typeof item.platform === "string" ? item.platform : "Social",
      author: typeof item.author === "string" ? item.author : "@unknown",
      content: typeof item.content === "string" ? item.content : "",
      topic: typeof item.topic === "string" ? item.topic : "Unlabeled",
      engagement: Number.isFinite(Number(item.engagement)) ? Number(item.engagement) : 0,
      signal: typeof item.signal === "string" ? item.signal : "Imported post",
      actuallyAmplified: Boolean(item.actuallyAmplified),
      explanation:
        typeof item.explanation === "string"
          ? item.explanation
          : item.actuallyAmplified
            ? "This imported post is labeled as amplified in the dataset."
            : "This imported post is labeled as not amplified in the dataset."
    }))
    .filter((item) => item.content.trim().length > 0);
}

function resetSession(newPosts) {
  state.posts = newPosts.length > 0 ? newPosts : defaultPosts;
  state.currentIndex = 0;
  state.reviewed = 0;
  state.correct = 0;
  state.actualAmplified = 0;
  state.topicTotals = {};

  renderPost();
  renderDashboard();
}

function handleUpload(event) {
  const file = event.target.files?.[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const importedPosts = sanitizeImportedPosts(parsed);

      if (importedPosts.length === 0) {
        window.alert("No valid posts found in that JSON file. Using the default exhibit dataset.");
        resetSession(defaultPosts);
        return;
      }

      resetSession(importedPosts);
    } catch (error) {
      window.alert("That file could not be parsed as JSON. Please try again with a valid export.");
      resetSession(defaultPosts);
    } finally {
      elements.datasetUpload.value = "";
    }
  };

  reader.readAsText(file);
}

elements.startTour.addEventListener("click", () => {
  elements.postCard.scrollIntoView({ behavior: "smooth", block: "start" });
});

elements.amplifiedButton.addEventListener("click", () => {
  classifyPost(true);
});

elements.organicButton.addEventListener("click", () => {
  classifyPost(false);
});

elements.nextButton.addEventListener("click", () => {
  cyclePost();
});

elements.datasetUpload.addEventListener("change", handleUpload);

renderPost();
renderDashboard();
