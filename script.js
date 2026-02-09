// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 检查用户是否已登录
    if (checkLoginStatus()) {
        // 已登录，初始化应用
        initApp();
        showMainContent();
    } else {
        // 未登录，初始化认证界面
        initAuth();
    }
});

// 全局变量
let globalTimerInterval = null;
let globalStartTime = null;
let currentUser = null;
let learningProgress = {};
let wrongQuestions = [];

// 用户数据存储键前缀
const USER_PREFIX = 'user_';
const LEARNING_PROGRESS_PREFIX = 'learning_progress_';
const WRONG_QUESTIONS_PREFIX = 'wrong_questions_';

// 检查登录状态
function checkLoginStatus() {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        loadUserLearningProgress();
        loadUserWrongQuestions();
        return true;
    }
    return false;
}

// 加载用户学习进度
function loadUserLearningProgress() {
    if (currentUser) {
        const progressKey = LEARNING_PROGRESS_PREFIX + currentUser.username;
        learningProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
    }
}

// 保存用户学习进度
function saveLearningProgress() {
    if (currentUser) {
        const progressKey = LEARNING_PROGRESS_PREFIX + currentUser.username;
        localStorage.setItem(progressKey, JSON.stringify(learningProgress));
    }
}

// 加载用户错题集
function loadUserWrongQuestions() {
    if (currentUser) {
        const wrongQuestionsKey = WRONG_QUESTIONS_PREFIX + currentUser.username;
        wrongQuestions = JSON.parse(localStorage.getItem(wrongQuestionsKey) || '[]');
    }
}

// 保存用户错题集
function saveWrongQuestions() {
    if (currentUser) {
        const wrongQuestionsKey = WRONG_QUESTIONS_PREFIX + currentUser.username;
        localStorage.setItem(wrongQuestionsKey, JSON.stringify(wrongQuestions));
    }
}

// 添加错题到错题集
function addToWrongQuestions(question, userAnswer) {
    // 检查是否已经在错题集中
    const isAlreadyExists = wrongQuestions.some(wq => wq.id === question.id);
    
    if (!isAlreadyExists) {
        const wrongQuestion = {
            id: question.id,
            question: question.question,
            options: question.options,
            correctAnswers: question.correctAnswers,
            userAnswer: userAnswer,
            category: question.category,
            type: question.type,
            timestamp: new Date().toISOString()
        };
        
        wrongQuestions.push(wrongQuestion);
        saveWrongQuestions();
    }
}

// 从错题集中移除已掌握的题目
function removeFromWrongQuestions(questionId) {
    // 确保类型一致，将questionId转换为数字
    const id = parseInt(questionId, 10);
    wrongQuestions = wrongQuestions.filter(wq => wq.id !== id);
    saveWrongQuestions();
    // 重新渲染错题集
    showWrongQuestions();
}

// 初始化认证界面
function initAuth() {
    try {
        // 登录和注册表单切换
        document.getElementById('switch-to-register').addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('login-section').classList.remove('active');
            document.getElementById('register-section').classList.add('active');
        });
        
        document.getElementById('switch-to-login').addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('register-section').classList.remove('active');
            document.getElementById('login-section').classList.add('active');
        });
        
        // 注册表单提交
        document.getElementById('register-form').addEventListener('submit', function(e) {
            try {
                e.preventDefault();
                const username = document.getElementById('register-username').value;
                const password = document.getElementById('register-password').value;
                const confirmPassword = document.getElementById('register-confirm-password').value;
                
                // 验证密码
                if (password !== confirmPassword) {
                    alert('两次输入的密码不一致，请重新输入');
                    return;
                }
                
                // 检查用户是否已存在
                const userKey = USER_PREFIX + username;
                if (localStorage.getItem(userKey)) {
                    alert('该用户名已存在，请使用其他姓名注册');
                    return;
                }
                
                // 创建新用户
                const userData = {
                    username,
                    password
                };
                localStorage.setItem(userKey, JSON.stringify(userData));
                
                // 自动登录
                currentUser = userData;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                loadUserLearningProgress();
                
                alert('注册成功！');
                initApp();
                showMainContent();
            } catch (error) {
                console.error('注册失败:', error);
                alert('注册失败，请稍后重试');
            }
        });
        
        // 登录表单提交
        document.getElementById('login-form').addEventListener('submit', function(e) {
            try {
                e.preventDefault();
                const username = document.getElementById('login-username').value;
                const password = document.getElementById('login-password').value;
                
                // 检查用户是否存在
                const userKey = USER_PREFIX + username;
                const storedUser = localStorage.getItem(userKey);
                
                if (!storedUser) {
                    alert('用户不存在，请先注册');
                    return;
                }
                
                const userData = JSON.parse(storedUser);
                
                // 验证密码
                if (userData.password !== password) {
                    alert('密码错误');
                    return;
                }
                
                // 登录成功
                currentUser = userData;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                loadUserLearningProgress();
                
                initApp();
                showMainContent();
            } catch (error) {
                console.error('登录失败:', error);
                alert('登录失败，请稍后重试');
            }
        });
    } catch (error) {
        console.error('初始化认证界面失败:', error);
        // 即使初始化失败，也继续执行
    }
}

// 显示主内容
function showMainContent() {
    // 隐藏认证界面
    document.getElementById('login-section').classList.remove('active');
    document.getElementById('register-section').classList.remove('active');
    
    // 显示主导航和内容
    document.getElementById('main-nav').style.display = 'flex';
    
    // 默认显示考试类型选择页面
    document.getElementById('exam-type-section').classList.add('active');
    document.getElementById('exam-type-btn').classList.add('active');
    
    // 只有在考试类型选择界面显示用户名片
    if (currentUser) {
        document.getElementById('user-card').style.display = 'flex';
        document.getElementById('user-name').textContent = currentUser.username;
    } else {
        document.getElementById('user-card').style.display = 'none';
    }
}

// 退出登录
function logout() {
    // 清除当前用户
    localStorage.removeItem('currentUser');
    currentUser = null;
    learningProgress = {};
    
    // 隐藏主内容和用户名片，显示登录界面
    document.getElementById('main-nav').style.display = 'none';
    document.getElementById('user-card').style.display = 'none';
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    document.getElementById('login-section').classList.add('active');
}

// 初始化退出登录功能
function initLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

// 初始化应用
function initApp() {
    try {
        // 初始化导航
        initNavigation();
        
        // 初始化考试类型选择
        initExamTypeSelection();
        
        // 初始化退出登录功能
        initLogout();
        
        // 尝试初始化其他功能，但即使失败也不影响登录
        try {
            // 初始化答题功能
            initQuiz();
        } catch (error) {
            console.error('初始化答题功能失败:', error);
        }
        
        try {
            // 初始化添加题目功能
            initAddQuestion();
        } catch (error) {
            console.error('初始化添加题目功能失败:', error);
        }
        
        try {
            // 初始化管理题目功能
            initManageQuestions();
        } catch (error) {
            console.error('初始化管理题目功能失败:', error);
        }
        
        try {
            // 初始化学习进度展示
            initProgressDisplay();
        } catch (error) {
            console.error('初始化学习进度展示失败:', error);
        }
    } catch (error) {
        console.error('初始化应用失败:', error);
        // 即使初始化失败，也继续执行
    }
}

// 初始化考试类型选择
function initExamTypeSelection() {
    const startExamBtns = document.querySelectorAll('.start-exam-btn');
    
    // 更新学习进度显示
    updateExamTypeProgress();
    
    startExamBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const examTypeCard = this.closest('.exam-type-card');
            const category = examTypeCard.dataset.category;
            
            // 切换到答题区域
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            document.getElementById('quiz-btn').classList.add('active');
            
            document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
            document.getElementById('quiz-section').classList.add('active');
            
            // 初始化答题，传入分类
            if (window.initQuizWithCategory) {
                window.initQuizWithCategory(category);
            }
        });
    });
}

// 更新考试类型选择页面的学习进度
function updateExamTypeProgress() {
    const examTypeCards = document.querySelectorAll('.exam-type-card');
    examTypeCards.forEach(card => {
        const category = card.dataset.category;
        const progress = learningProgress[category];
        if (progress) {
            // 添加进度显示
            let progressHtml = `<div class="progress-info">
                <span>正确率：${progress.accuracy || 0}%</span>
                <span>上次尝试：${progress.lastAttempt ? new Date(progress.lastAttempt).toLocaleDateString() : '未尝试'}</span>
            </div>`;
            // 检查是否已存在进度信息
            const existingProgress = card.querySelector('.progress-info');
            if (existingProgress) {
                existingProgress.innerHTML = progressHtml;
            } else {
                card.insertAdjacentHTML('beforeend', progressHtml);
            }
        }
    });
}

// 保存学习进度
function saveLearningProgress() {
    if (currentUser) {
        const progressKey = LEARNING_PROGRESS_PREFIX + currentUser.username;
        localStorage.setItem(progressKey, JSON.stringify(learningProgress));
    }
}

// 重置计时器
function resetTimer() {
    if (globalTimerInterval) {
        clearInterval(globalTimerInterval);
    }
    globalStartTime = new Date();
    globalTimerInterval = setInterval(updateTimer, 1000);
}

// 更新计时器
function updateTimer() {
    if (!globalStartTime) return;
    const now = new Date();
    const elapsedSeconds = Math.floor((now - globalStartTime) / 1000);
    const minutes = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
    const seconds = (elapsedSeconds % 60).toString().padStart(2, '0');
    const timerEl = document.getElementById('timer');
    if (timerEl) {
        timerEl.textContent = `${minutes}:${seconds}`;
    }
}

// 停止计时器
function stopTimer() {
    if (globalTimerInterval) {
        clearInterval(globalTimerInterval);
        globalTimerInterval = null;
    }
}

// 计算总时间（将两个时间字符串相加）
function calculateTotalTime(time1, time2) {
    const [h1, m1] = time1.split(':').map(Number);
    const [h2, m2] = time2.split(':').map(Number);
    
    const totalMinutes = h1 * 60 + m1 + h2 * 60 + m2;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// 计算平均每题用时
function calculateAverageTime(totalTime, questionCount) {
    const [h, m] = totalTime.split(':').map(Number);
    const totalMinutes = h * 60 + m;
    const avgMinutes = totalMinutes / questionCount;
    
    // 转换为秒数显示
    const avgSeconds = Math.round(avgMinutes * 60);
    return `${avgSeconds}秒`;
}

// 初始化答题功能
function initQuiz() {
    try {
        initQuizWithCategory('all');
    } catch (error) {
        console.error('初始化答题功能失败:', error);
    }
}

// 按分类初始化答题功能
function initQuizWithCategory(category = 'all') {
    let currentQuestionIndex = 0;
    let questions = [];
    let selectedAnswer = null;
    let isChecked = false;
    let correctCount = 0;
    let isComprehensiveTest = false;
    
    // 元素
    const questionNumberEl = document.getElementById('question-number');
    const totalQuestionsEl = document.getElementById('total-questions');
    const questionTextEl = document.getElementById('question-text');
    const optionsEl = document.getElementById('options');
    const feedbackEl = document.getElementById('feedback');
    const explanationEl = document.getElementById('explanation');
    const prevBtn = document.getElementById('prev-btn');
    const checkBtn = document.getElementById('check-btn');
    const nextBtn = document.getElementById('next-btn');
    const examCategoryEl = document.getElementById('exam-category');
    const progressFillEl = document.getElementById('progress-fill');
    const correctCountEl = document.getElementById('correct-count');
    const totalCountEl = document.getElementById('total-count');
    
    // 加载考试状态
    function loadExamState() {
        if (currentUser) {
            const examStateKey = `exam_state_${currentUser.username}_${category}`;
            const savedState = localStorage.getItem(examStateKey);
            if (savedState) {
                const state = JSON.parse(savedState);
                currentQuestionIndex = state.currentQuestionIndex || 0;
                correctCount = state.correctCount || 0;
                correctCountEl.textContent = correctCount;
                return true;
            }
        }
        return false;
    }
    
    // 保存考试状态
    function saveExamState() {
        if (currentUser) {
            const examStateKey = `exam_state_${currentUser.username}_${category}`;
            const state = {
                currentQuestionIndex: currentQuestionIndex,
                correctCount: correctCount,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem(examStateKey, JSON.stringify(state));
        }
    }
    
    // 清除考试状态
    function clearExamState() {
        if (currentUser) {
            const examStateKey = `exam_state_${currentUser.username}_${category}`;
            localStorage.removeItem(examStateKey);
        }
    }
    
    // 加载问题
    function loadQuestions() {
        if (category === 'all') {
            questions = questionManager.getAllQuestions();
            examCategoryEl.textContent = '考试类型：全部';
        } else if (category === '综合能力测试') {
            // 综合能力测试：随机抽取50道题
            isComprehensiveTest = true;
            const allQuestions = questionManager.getAllQuestions();
            // 随机打乱题目顺序
            const shuffledQuestions = allQuestions.sort(() => Math.random() - 0.5);
            // 取前50道题
            questions = shuffledQuestions.slice(0, 50);
            examCategoryEl.textContent = '考试类型：综合能力测试（模拟考试）';
        } else {
            questions = questionManager.getQuestionsByCategory(category);
            examCategoryEl.textContent = `考试类型：${category}`;
        }
        
        totalQuestionsEl.textContent = questions.length;
        totalCountEl.textContent = questions.length;
        correctCount = 0;
        correctCountEl.textContent = correctCount;
        updateProgress();
        
        if (questions.length > 0) {
            resetTimer();
            // 尝试加载保存的考试状态
            const hasSavedState = loadExamState();
            // 如果有保存的状态，从保存的位置开始；否则从第一题开始
            showQuestion(hasSavedState ? currentQuestionIndex : 0);
        } else {
            stopTimer();
            questionTextEl.textContent = '该分类下暂无问题，请先添加题目';
            optionsEl.innerHTML = '';
            checkBtn.disabled = true;
        }
    }
    
    // 显示问题
    function showQuestion(index) {
        if (index < 0 || index >= questions.length) return;
        
        currentQuestionIndex = index;
        selectedAnswer = null;
        isChecked = false;
        
        const question = questions[index];
        questionNumberEl.textContent = index + 1;
        questionTextEl.textContent = question.question;
        
        // 添加题型提示
        let typeHint = '';
        if (question.type === 'single' || !question.type) {
            typeHint = '单选题，请选择你认为正确的答案！';
        } else if (question.type === 'multiple') {
            typeHint = '多选题，请选择所有你认为正确的答案！';
        } else if (question.type === 'truefalse') {
            typeHint = '判断题，请选择正确或错误！';
        } else if (question.type === 'essay') {
            typeHint = '解答题，请输入你的答案！';
        }
        
        // 根据题目类型显示不同的内容
        if (question.type === 'essay') {
            // 解答题：显示文本框
            optionsEl.innerHTML = `
                <div class="question-type-hint">${typeHint}</div>
                <div class="essay-input">
                    <label for="essay-answer-input">请输入您的答案：</label>
                    <textarea id="essay-answer-input" class="essay-answer" placeholder="请在此输入您的答案..."></textarea>
                </div>
            `;
        } else {
            // 选择题：显示选项
            optionsEl.innerHTML = `<div class="question-type-hint">${typeHint}</div>`;
            
            // 检查options的类型，兼容数组和对象格式
            if (Array.isArray(question.options)) {
                // 数组格式：每个元素是完整的选项文本，如"A. 选项内容"
                question.options.forEach((optionText, index) => {
                    if (optionText) {
                        // 从选项文本中提取答案标识（如"A", "B", "C", "D"）
                        const match = optionText.match(/^([A-Za-z])[.:]/);
                        const key = match ? match[1] : String.fromCharCode(65 + index); // 默认使用A, B, C, D
                        
                        const optionEl = document.createElement('button');
                        optionEl.className = 'option';
                        optionEl.textContent = optionText;
                        optionEl.dataset.answer = key;
                        optionEl.addEventListener('click', function() {
                            if (!isChecked) {
                                if (question.type === 'single' || !question.type || question.type === 'truefalse') {
                                    // 单选题、兼容旧数据或判断题：单选逻辑
                                    document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
                                    this.classList.add('selected');
                                    selectedAnswer = this.dataset.answer;
                                } else if (question.type === 'multiple') {
                                    // 多选题：多选逻辑
                                    this.classList.toggle('selected');
                                    // 清除selectedAnswer，因为多选题使用selectedOptions
                                    selectedAnswer = null;
                                }
                            }
                        });
                        optionsEl.appendChild(optionEl);
                    }
                });
            } else if (typeof question.options === 'object') {
                // 对象格式：键是答案标识（如"A", "B"），值是选项内容
                Object.entries(question.options).forEach(([key, value]) => {
                    if (value) {
                        const optionEl = document.createElement('button');
                        optionEl.className = 'option';
                        optionEl.textContent = `${key}. ${value}`;
                        optionEl.dataset.answer = key;
                        optionEl.addEventListener('click', function() {
                            if (!isChecked) {
                                if (question.type === 'single' || !question.type || question.type === 'truefalse') {
                                    // 单选题、兼容旧数据或判断题：单选逻辑
                                    document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
                                    this.classList.add('selected');
                                    selectedAnswer = this.dataset.answer;
                                } else if (question.type === 'multiple') {
                                    // 多选题：多选逻辑
                                    this.classList.toggle('selected');
                                    // 清除selectedAnswer，因为多选题使用selectedOptions
                                    selectedAnswer = null;
                                }
                            }
                        });
                        optionsEl.appendChild(optionEl);
                    }
                });
            }
        }
        
        // 重置反馈和解析
        feedbackEl.innerHTML = '';
        explanationEl.innerHTML = '';
        
        // 更新按钮状态
        prevBtn.disabled = index === 0;
        nextBtn.disabled = true;
        checkBtn.disabled = false;
        checkBtn.textContent = '检查答案';
        
        // 保存考试状态
        saveExamState();
    }
    
    // 检查答案
    function checkAnswer() {
        const question = questions[currentQuestionIndex];
        let isCorrect = false;
        
        // 根据题目类型检查答案
        if (question.type === 'single' || !question.type || question.type === 'truefalse') {
            // 单选题、兼容旧数据或判断题
            // 优先检查DOM中是否有选中的选项
            const selectedOption = document.querySelector('.option.selected');
            if (!selectedOption) {
                alert('请选择一个答案');
                return;
            }
            // 确保selectedAnswer变量被正确设置
            selectedAnswer = selectedOption.dataset.answer;
            // 兼容correctAnswer和correctAnswers属性
            const correctAnswer = question.correctAnswer || question.correctAnswers;
            isCorrect = selectedAnswer === correctAnswer;
        } else if (question.type === 'multiple') {
            // 多选题
            const selectedOptions = Array.from(document.querySelectorAll('.option.selected')).map(opt => opt.dataset.answer);
            if (selectedOptions.length === 0) {
                alert('请至少选择一个答案');
                return;
            }
            // 排序后比较，确保顺序不影响判断
            const selectedAnswers = selectedOptions.sort().join('');
            // 处理正确答案，移除所有非字母字符，排序后比较
            const correctAnswers = (question.correctAnswers || question.correctAnswer || '').replace(/[^A-Za-z]/g, '').split('').sort().join('');
            isCorrect = selectedAnswers === correctAnswers;
        } else if (question.type === 'essay') {
            // 解答题：检查是否输入了答案
            const essayAnswerInput = document.getElementById('essay-answer-input');
            if (essayAnswerInput && !essayAnswerInput.value.trim()) {
                alert('请输入答案');
                return;
            }
            isCorrect = true;
        }
        
        isChecked = true;
        
        // 显示反馈
        feedbackEl.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        if (question.type === 'single' || !question.type || question.type === 'truefalse') {
            feedbackEl.textContent = isCorrect ? '回答正确！' : `回答错误！正确答案是 ${question.correctAnswer}`;
        } else if (question.type === 'multiple') {
            feedbackEl.textContent = isCorrect ? '回答正确！' : `回答错误！正确答案是 ${question.correctAnswers}`;
        } else if (question.type === 'essay') {
            feedbackEl.textContent = '解答题：请参考参考答案';
        }
        
        // 显示解析
        explanationEl.innerHTML = `<h3>解析：</h3><p>${question.explanation}</p>`;
        
        // 如果是解答题，显示参考答案
        if (question.type === 'essay' && question.referenceAnswer) {
            explanationEl.innerHTML += `<h3>参考答案：</h3><p>${question.referenceAnswer}</p>`;
        }
        
        // 标记正确和错误的选项（仅适用于选择题和判断题）
        if (question.type === 'single' || question.type === 'multiple' || question.type === 'truefalse') {
            document.querySelectorAll('.option').forEach(option => {
                // 先移除所有可能存在的标记类
                option.classList.remove('correct', 'incorrect');
                
                const answer = option.dataset.answer;
                if (question.type === 'single' || !question.type || question.type === 'truefalse') {
                    // 单选题或判断题
                    // 兼容correctAnswer和correctAnswers属性
                    const correctAnswer = question.correctAnswer || question.correctAnswers;
                    if (answer === correctAnswer) {
                        // 正确选项标记为correct
                        option.classList.add('correct');
                    } else if (answer === selectedAnswer && !isCorrect) {
                        // 只有在回答错误且选择了错误选项时才标记为incorrect
                        option.classList.add('incorrect');
                    }
                } else if (question.type === 'multiple') {
                    // 多选题
                    // 处理正确答案，移除所有非字母字符
                    const correctAnswers = (question.correctAnswers || question.correctAnswer || '').replace(/[^A-Za-z]/g, '');
                    const correctAnswersArray = correctAnswers.split('');
                    const selectedAnswersArray = Array.from(document.querySelectorAll('.option.selected')).map(opt => opt.dataset.answer);
                    
                    // 无论是否回答正确，只要是正确选项就标记为correct
                    if (correctAnswersArray.includes(answer)) {
                        option.classList.add('correct');
                    } else if (selectedAnswersArray.includes(answer) && !isCorrect) {
                        // 只有在回答错误且选择了错误选项时才标记为incorrect
                        option.classList.add('incorrect');
                    }
                }
            });
        }
        
        // 更新正确计数
        if (isCorrect && !question.isAnswered) {
            correctCount++;
            correctCountEl.textContent = correctCount;
            question.isAnswered = true;
            updateProgress();
        }
        
        // 如果回答错误，添加到错题集
        if (!isCorrect) {
            let userAnswer;
            if (question.type === 'single' || !question.type || question.type === 'truefalse') {
                userAnswer = selectedAnswer;
            } else if (question.type === 'multiple') {
                userAnswer = Array.from(document.querySelectorAll('.option.selected')).map(opt => opt.dataset.answer).sort().join('');
            } else if (question.type === 'essay') {
                const essayAnswerInput = document.getElementById('essay-answer-input');
                userAnswer = essayAnswerInput ? essayAnswerInput.value.trim() : '';
            }
            addToWrongQuestions(question, userAnswer);
        }
        
        // 更新按钮状态
        checkBtn.disabled = true;
        nextBtn.disabled = false;
    }
    
    // 更新进度
    function updateProgress() {
        const progress = (currentQuestionIndex + 1) / questions.length * 100;
        progressFillEl.style.width = `${progress}%`;
    }
    
    // 事件监听
    checkBtn.addEventListener('click', checkAnswer);
    
    prevBtn.addEventListener('click', function() {
        showQuestion(currentQuestionIndex - 1);
        updateProgress();
    });
    
    nextBtn.addEventListener('click', function() {
        if (currentQuestionIndex < questions.length - 1) {
            showQuestion(currentQuestionIndex + 1);
            updateProgress();
        } else {
            // 完成所有问题
            stopTimer();
            const accuracy = Math.round((correctCount / questions.length) * 100);
            const score = correctCount; // 综合能力测试：每题1分
            const timerEl = document.getElementById('timer');
            const timeUsed = timerEl ? timerEl.textContent : '00:00';
            
            // 更新学习进度 - 累计统计所有尝试
            if (!learningProgress[category]) {
                learningProgress[category] = {
                    totalAttempts: 1,
                    totalQuestions: questions.length,
                    totalAnswered: questions.length,
                    correctQuestions: correctCount,
                    accuracy: accuracy,
                    lastAttempt: new Date().toISOString(),
                    totalTimeUsed: timeUsed,
                    averageTimePerQuestion: calculateAverageTime(timeUsed, questions.length)
                };
            } else {
                // 累计统计数据
                const existing = learningProgress[category];
                const totalAnswered = existing.totalAnswered + questions.length;
                const totalCorrect = existing.correctQuestions + correctCount;
                const newAccuracy = Math.round((totalCorrect / totalAnswered) * 100);
                
                learningProgress[category] = {
                    ...existing,
                    totalAttempts: existing.totalAttempts + 1,
                    totalAnswered: totalAnswered,
                    correctQuestions: totalCorrect,
                    accuracy: newAccuracy,
                    lastAttempt: new Date().toISOString(),
                    totalTimeUsed: calculateTotalTime(existing.totalTimeUsed, timeUsed),
                    averageTimePerQuestion: calculateAverageTime(calculateTotalTime(existing.totalTimeUsed, timeUsed), totalAnswered)
                };
            }
            saveLearningProgress();
            
            // 显示完成提示
            if (isComprehensiveTest) {
                // 综合能力测试：显示分数和评估
                let evaluation = '';
                if (score >= 45) {
                    evaluation = '优秀！您的知识掌握非常扎实，继续保持！';
                } else if (score >= 35) {
                    evaluation = '良好！您的知识掌握较为扎实，还有提升空间。';
                } else if (score >= 25) {
                    evaluation = '及格！您的知识掌握基本达标，需要加强学习。';
                } else {
                    evaluation = '不及格！您的知识掌握还有较大差距，建议认真学习。';
                }
                
                alert(`综合能力测试完成！\n得分：${score}分（满分50分）\n正确率：${accuracy}%\n用时：${timeUsed}\n\n评估：${evaluation}`);
                
                // 跳转到考试类型选择页面
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                document.getElementById('exam-type-btn').classList.add('active');
                
                document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
                document.getElementById('exam-type-section').classList.add('active');
            } else {
                // 普通考试：显示正确率
                alert(`已完成所有问题！\n正确率：${accuracy}%\n用时：${timeUsed}`);
                loadQuestions();
            }
        }
    });
    
    // 退出按钮事件
    const exitBtn = document.getElementById('exit-btn');
    exitBtn.addEventListener('click', function() {
        // 停止计时器
        stopTimer();
        
        // 计算当前正确率
        const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
        const timerEl = document.getElementById('timer');
        const timeUsed = timerEl ? timerEl.textContent : '00:00';
        
        // 更新学习进度 - 累计统计所有尝试
        if (!learningProgress[category]) {
            learningProgress[category] = {
                totalAttempts: 1,
                totalQuestions: questions.length,
                totalAnswered: questions.length,
                correctQuestions: correctCount,
                accuracy: accuracy,
                lastAttempt: new Date().toISOString(),
                totalTimeUsed: timeUsed,
                averageTimePerQuestion: calculateAverageTime(timeUsed, questions.length)
            };
        } else {
            // 累计统计数据
            const existing = learningProgress[category];
            const totalAnswered = existing.totalAnswered + questions.length;
            const totalCorrect = existing.correctQuestions + correctCount;
            const newAccuracy = Math.round((totalCorrect / totalAnswered) * 100);
            
            learningProgress[category] = {
                ...existing,
                totalAttempts: existing.totalAttempts + 1,
                totalAnswered: totalAnswered,
                correctQuestions: totalCorrect,
                accuracy: newAccuracy,
                lastAttempt: new Date().toISOString(),
                totalTimeUsed: calculateTotalTime(existing.totalTimeUsed, timeUsed),
                averageTimePerQuestion: calculateAverageTime(calculateTotalTime(existing.totalTimeUsed, timeUsed), totalAnswered)
            };
        }
        saveLearningProgress();
        
        // 保存考试状态
        saveExamState();
        
        // 显示退出提示
        alert(`已退出答题！\n当前正确率：${accuracy}%\n用时：${timeUsed}`);
        
        // 切换到考试类型选择页面
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.getElementById('exam-type-btn').classList.add('active');
        
        document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
        document.getElementById('exam-type-section').classList.add('active');
    });
    
    // 初始加载问题
    loadQuestions();
    
    // 导出重新加载问题的方法（用于添加题目后刷新）
    window.reloadQuiz = loadQuestions;
    // 导出按分类初始化答题的方法
    window.initQuizWithCategory = initQuizWithCategory;
}

// 初始化学习进度展示
function initProgressDisplay() {
    updateProgressDisplay();
}

// 更新学习进度展示
function updateProgressDisplay() {
    // 计算总体统计数据
    let totalAnswered = 0;
    let totalCorrect = 0;
    let totalTimeMinutes = 0;
    
    // 计算各分类统计数据
    const categoryStats = {};
    
    // 遍历所有分类的学习进度
    Object.keys(learningProgress).forEach(category => {
        const progress = learningProgress[category];
        if (progress) {
            // 累加总体数据
            totalAnswered += progress.totalQuestions || 0;
            totalCorrect += progress.correctQuestions || 0;
            
            // 计算用时（转换为分钟）
            if (progress.timeUsed) {
                const timeParts = progress.timeUsed.split(':');
                const minutes = parseInt(timeParts[0]) || 0;
                const seconds = parseInt(timeParts[1]) || 0;
                totalTimeMinutes += minutes + seconds / 60;
            }
            
            // 保存分类数据
            categoryStats[category] = {
                totalQuestions: progress.totalQuestions || 0,
                correctQuestions: progress.correctQuestions || 0,
                accuracy: progress.accuracy || 0,
                timeUsed: progress.timeUsed || '00:00',
                lastAttempt: progress.lastAttempt || new Date().toISOString()
            };
        }
    });
    
    // 计算总体正确率
    const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
    
    // 格式化总用时
    const totalHours = Math.floor(totalTimeMinutes / 60);
    const remainingMinutes = Math.floor(totalTimeMinutes % 60);
    const formattedTotalTime = `${totalHours.toString().padStart(2, '0')}:${remainingMinutes.toString().padStart(2, '0')}`;
    
    // 更新总体统计显示
    document.getElementById('total-answered').textContent = totalAnswered;
    document.getElementById('total-correct').textContent = totalCorrect;
    document.getElementById('overall-accuracy').textContent = `${overallAccuracy}%`;
    document.getElementById('total-time').textContent = formattedTotalTime;
    
    // 更新分类统计显示
    const categoryStatsEl = document.getElementById('category-stats');
    categoryStatsEl.innerHTML = '';
    
    // 定义分类名称映射，确保显示顺序
    const categoryOrder = ['安装技术', '安全', '服务', '综合能力测试'];
    
    categoryOrder.forEach(category => {
        const stats = categoryStats[category];
        if (stats) {
            const categoryCard = document.createElement('div');
            categoryCard.className = 'category-stat-card';
            categoryCard.innerHTML = `
                <h4>${category}</h4>
                <div class="category-stat-details">
                    <span class="category-stat-label">答题数</span>
                    <span class="category-stat-value">${stats.totalQuestions}</span>
                </div>
                <div class="category-stat-details">
                    <span class="category-stat-label">正确数</span>
                    <span class="category-stat-value">${stats.correctQuestions}</span>
                </div>
                <div class="category-stat-details">
                    <span class="category-stat-label">用时</span>
                    <span class="category-stat-value">${stats.timeUsed}</span>
                </div>
                <div class="category-stat-details">
                    <span class="category-stat-label">上次尝试</span>
                    <span class="category-stat-value">${new Date(stats.lastAttempt).toLocaleDateString()}</span>
                </div>
                <div class="category-accuracy">正确率：${stats.accuracy}%</div>
            `;
            categoryStatsEl.appendChild(categoryCard);
        } else {
            // 显示未答题的分类
            const categoryCard = document.createElement('div');
            categoryCard.className = 'category-stat-card';
            categoryCard.innerHTML = `
                <h4>${category}</h4>
                <div class="category-stat-details">
                    <span class="category-stat-label">答题数</span>
                    <span class="category-stat-value">0</span>
                </div>
                <div class="category-stat-details">
                    <span class="category-stat-label">正确数</span>
                    <span class="category-stat-value">0</span>
                </div>
                <div class="category-stat-details">
                    <span class="category-stat-label">用时</span>
                    <span class="category-stat-value">00:00</span>
                </div>
                <div class="category-stat-details">
                    <span class="category-stat-label">上次尝试</span>
                    <span class="category-stat-value">未尝试</span>
                </div>
                <div class="category-accuracy">正确率：0%</div>
            `;
            categoryStatsEl.appendChild(categoryCard);
        }
    });
    
    // 更新错题集显示
    const wrongQuestionsList = document.getElementById('wrong-questions-list');
    const wrongQuestionsEmpty = document.getElementById('wrong-questions-empty');
    const reviewWrongQuestionsBtn = document.getElementById('review-wrong-questions');
    
    if (wrongQuestions.length > 0) {
        wrongQuestionsEmpty.style.display = 'none';
        wrongQuestionsList.style.display = 'grid';
        reviewWrongQuestionsBtn.style.display = 'block';
        
        // 清空错题列表
        wrongQuestionsList.innerHTML = '';
        
        // 按分类分组错题
        const wrongQuestionsByCategory = {};
        wrongQuestions.forEach(question => {
            if (!wrongQuestionsByCategory[question.category]) {
                wrongQuestionsByCategory[question.category] = [];
            }
            wrongQuestionsByCategory[question.category].push(question);
        });
        
        // 遍历分类显示错题
        Object.keys(wrongQuestionsByCategory).forEach(category => {
            const categoryQuestions = wrongQuestionsByCategory[category];
            
            // 创建分类标题
            const categoryHeader = document.createElement('div');
            categoryHeader.className = 'wrong-questions-category-header';
            categoryHeader.innerHTML = `<h4>${category} (${categoryQuestions.length}题)</h4>`;
            wrongQuestionsList.appendChild(categoryHeader);
            
            // 显示该分类的错题
            categoryQuestions.forEach(question => {
                const wrongQuestionItem = document.createElement('div');
                wrongQuestionItem.className = 'wrong-question-item';
                
                // 格式化题目类型
                let questionTypeText = '单选题';
                if (question.type === 'multiple') {
                    questionTypeText = '多选题';
                } else if (question.type === 'truefalse') {
                    questionTypeText = '判断题';
                } else if (question.type === 'essay') {
                    questionTypeText = '解答题';
                }
                
                // 格式化用户答案
                let userAnswerText = question.userAnswer;
                if (question.type === 'multiple' && Array.isArray(userAnswerText)) {
                    userAnswerText = userAnswerText.join('、');
                }
                
                // 格式化正确答案
                let correctAnswersText = question.correctAnswers;
                if (question.type === 'multiple' && Array.isArray(correctAnswersText)) {
                    correctAnswersText = correctAnswersText.join('、');
                }
                
                wrongQuestionItem.innerHTML = `
                    <h4>${question.question}</h4>
                    <p><strong>题型：</strong>${questionTypeText}</p>
                    <p><strong>你的答案：</strong>${userAnswerText}</p>
                    <p><strong>正确答案：</strong>${correctAnswersText}</p>
                    <div class="wrong-question-meta">
                        <span>错误时间：${new Date(question.timestamp).toLocaleString()}</span>
                        <button class="remove-wrong-question" data-question-id="${question.id}">移除</button>
                    </div>
                `;
                
                wrongQuestionsList.appendChild(wrongQuestionItem);
            });
        });
        
        // 添加移除错题的事件监听
        document.querySelectorAll('.remove-wrong-question').forEach(btn => {
            btn.addEventListener('click', function() {
                const questionId = this.getAttribute('data-question-id');
                removeFromWrongQuestions(questionId);
                updateProgressDisplay();
            });
        });
        
        // 添加复习错题的事件监听
        reviewWrongQuestionsBtn.addEventListener('click', function() {
            startWrongQuestionsReview();
        });
    } else {
        wrongQuestionsEmpty.style.display = 'block';
        wrongQuestionsList.style.display = 'none';
        reviewWrongQuestionsBtn.style.display = 'none';
    }
}

// 导出更新学习进度显示的方法
window.updateProgressDisplay = updateProgressDisplay;

// 初始化导航
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');
    
    navBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 移除所有按钮的active类
            navBtns.forEach(b => b.classList.remove('active'));
            // 添加当前按钮的active类
            this.classList.add('active');
            
            // 隐藏所有部分
            sections.forEach(section => section.classList.remove('active'));
            
            // 显示对应部分
            let sectionId;
            if (this.id === 'wrong-questions-nav-btn') {
                // 错题集按钮特殊处理，显示学习进度页面
                sectionId = 'progress-section';
            } else {
                sectionId = this.id.replace('-btn', '-section');
            }
            
            const targetSection = document.getElementById(sectionId);
            if (targetSection) {
                targetSection.classList.add('active');
                
                // 只有在考试类型选择界面显示用户名片
                if (sectionId === 'exam-type-section' && currentUser) {
                    document.getElementById('user-card').style.display = 'flex';
                    document.getElementById('user-name').textContent = currentUser.username;
                } else {
                    document.getElementById('user-card').style.display = 'none';
                }
                
                // 如果是学习进度页面，更新数据
                if (this.id === 'progress-btn' || this.id === 'wrong-questions-nav-btn') {
                    if (window.updateProgressDisplay) {
                        window.updateProgressDisplay();
                    }
                }
            }
        });
    });
}

// 错题复习相关变量
let currentWrongQuestionIndex = 0;
let wrongQuestionsForReview = [];

// 开始错题复习
function startWrongQuestionsReview() {
    if (wrongQuestions.length === 0) {
        alert('暂无错题可复习');
        return;
    }
    
    // 复制错题集用于复习
    wrongQuestionsForReview = [...wrongQuestions];
    currentWrongQuestionIndex = 0;
    
    // 切换到错题复习区域
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    document.getElementById('wrong-questions-section').classList.add('active');
    
    // 更新题目计数
    document.getElementById('wrong-total-questions').textContent = wrongQuestionsForReview.length;
    
    // 显示第一题
    showWrongQuestion(currentWrongQuestionIndex);
    
    // 添加事件监听
    document.getElementById('wrong-check-btn').addEventListener('click', checkWrongQuestionAnswer);
    document.getElementById('wrong-prev-btn').addEventListener('click', () => {
        if (currentWrongQuestionIndex > 0) {
            currentWrongQuestionIndex--;
            showWrongQuestion(currentWrongQuestionIndex);
        }
    });
    document.getElementById('wrong-next-btn').addEventListener('click', () => {
        if (currentWrongQuestionIndex < wrongQuestionsForReview.length - 1) {
            currentWrongQuestionIndex++;
            showWrongQuestion(currentWrongQuestionIndex);
        }
    });
    document.getElementById('exit-wrong-questions').addEventListener('click', exitWrongQuestionsReview);
}

// 显示错题
function showWrongQuestion(index) {
    const question = wrongQuestionsForReview[index];
    if (!question) return;
    
    // 更新题目计数
    document.getElementById('wrong-question-number').textContent = index + 1;
    
    // 显示题目内容
    document.getElementById('wrong-question-text').textContent = question.question;
    
    // 显示选项（如果不是解答题）
    const optionsEl = document.getElementById('wrong-options');
    const feedbackEl = document.getElementById('wrong-feedback');
    const explanationEl = document.getElementById('wrong-explanation');
    
    // 清空内容
    optionsEl.innerHTML = '';
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';
    explanationEl.innerHTML = '';
    
    // 重置按钮状态
    document.getElementById('wrong-check-btn').disabled = false;
    document.getElementById('wrong-prev-btn').disabled = index === 0;
    document.getElementById('wrong-next-btn').disabled = true;
    
    // 显示选项
    if (question.type === 'single' || question.type === 'multiple' || question.type === 'truefalse') {
        question.options.forEach((option, i) => {
            const optionEl = document.createElement('div');
            optionEl.className = 'option';
            optionEl.dataset.answer = String.fromCharCode(65 + i); // A, B, C, D...
            optionEl.innerHTML = `
                <input type="${question.type === 'multiple' ? 'checkbox' : 'radio'}" 
                       name="wrong-answer-${index}" 
                       value="${String.fromCharCode(65 + i)}">
                <label>${String.fromCharCode(65 + i)}. ${option}</label>
            `;
            optionsEl.appendChild(optionEl);
            
            // 添加选项点击事件
            optionEl.addEventListener('click', function() {
                const input = this.querySelector('input');
                if (input.type === 'checkbox') {
                    input.checked = !input.checked;
                } else {
                    document.querySelectorAll(`input[name="wrong-answer-${index}"]`).forEach(inp => {
                        inp.checked = false;
                    });
                    input.checked = true;
                }
            });
        });
    } else if (question.type === 'essay') {
        // 解答题显示文本域
        optionsEl.innerHTML = `
            <textarea id="wrong-essay-answer-input" 
                      class="essay-answer-input" 
                      placeholder="请输入你的答案"></textarea>
        `;
    }
}

// 检查错题答案
function checkWrongQuestionAnswer() {
    const question = wrongQuestionsForReview[currentWrongQuestionIndex];
    if (!question) return;
    
    let isCorrect = false;
    let userAnswer = '';
    
    // 获取用户答案
    if (question.type === 'single' || question.type === 'truefalse') {
        const selectedInput = document.querySelector(`input[name="wrong-answer-${currentWrongQuestionIndex}"]:checked`);
        if (selectedInput) {
            userAnswer = selectedInput.value;
            // 处理正确答案，移除所有非字母字符
            const correctAnswer = question.correctAnswers.replace(/[^A-Za-z]/g, '');
            isCorrect = userAnswer === correctAnswer;
        } else {
            alert('请选择答案');
            return;
        }
    } else if (question.type === 'multiple') {
        const selectedInputs = document.querySelectorAll(`input[name="wrong-answer-${currentWrongQuestionIndex}"]:checked`);
        if (selectedInputs.length === 0) {
            alert('请至少选择一个答案');
            return;
        }
        userAnswer = Array.from(selectedInputs).map(inp => inp.value).sort().join('');
        // 处理正确答案，移除所有非字母字符并排序
        const correctAnswer = question.correctAnswers.replace(/[^A-Za-z]/g, '').split('').sort().join('');
        isCorrect = userAnswer === correctAnswer;
    } else if (question.type === 'essay') {
        const essayAnswerInput = document.getElementById('wrong-essay-answer-input');
        if (essayAnswerInput) {
            userAnswer = essayAnswerInput.value.trim();
            isCorrect = true; // 解答题默认视为正确
        } else {
            alert('请输入答案');
            return;
        }
    }
    
    // 显示反馈
    const feedbackEl = document.getElementById('wrong-feedback');
    const explanationEl = document.getElementById('wrong-explanation');
    
    feedbackEl.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
    if (question.type === 'single' || question.type === 'truefalse') {
        feedbackEl.textContent = isCorrect ? '回答正确！' : `回答错误！正确答案是 ${question.correctAnswers}`;
    } else if (question.type === 'multiple') {
        feedbackEl.textContent = isCorrect ? '回答正确！' : `回答错误！正确答案是 ${question.correctAnswers}`;
    } else if (question.type === 'essay') {
        feedbackEl.textContent = '解答题：请参考参考答案';
    }
    
    // 显示解析
    explanationEl.innerHTML = `<h3>解析：</h3><p>${question.explanation || '暂无解析'}</p>`;
    
    // 如果是解答题，显示参考答案
    if (question.type === 'essay' && question.referenceAnswer) {
        explanationEl.innerHTML += `<h3>参考答案：</h3><p>${question.referenceAnswer}</p>`;
    }
    
    // 标记正确和错误的选项（仅适用于选择题和判断题）
    if (question.type === 'single' || question.type === 'multiple' || question.type === 'truefalse') {
        document.querySelectorAll('.option').forEach(option => {
            const answer = option.dataset.answer;
            if (question.type === 'single' || question.type === 'truefalse') {
                // 单选题或判断题
                const correctAnswer = question.correctAnswers.replace(/[^A-Za-z]/g, '');
                if (answer === correctAnswer) {
                    option.classList.add('correct');
                } else if (answer === userAnswer && !isCorrect) {
                    option.classList.add('incorrect');
                }
            } else if (question.type === 'multiple') {
                // 多选题
                const correctAnswers = question.correctAnswers.replace(/[^A-Za-z]/g, '');
                if (correctAnswers.includes(answer)) {
                    option.classList.add('correct');
                } else if (userAnswer.includes(answer) && !isCorrect) {
                    option.classList.add('incorrect');
                }
            }
        });
    }
    
    // 更新按钮状态
    document.getElementById('wrong-check-btn').disabled = true;
    document.getElementById('wrong-next-btn').disabled = false;
    
    // 如果回答正确，从错题集中移除
    if (isCorrect) {
        removeFromWrongQuestions(question.id);
    }
}

// 退出错题复习
function exitWrongQuestionsReview() {
    // 切换到学习进度统计页面
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('progress-btn').classList.add('active');
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    document.getElementById('progress-section').classList.add('active');
    
    // 更新学习进度显示
    updateProgressDisplay();
}

// 初始化添加题目功能
function initAddQuestion() {
    const addForm = document.getElementById('add-form');
    const questionTypeEl = document.getElementById('question-type');
    const optionsGroupEl = document.getElementById('options-group');
    const correctAnswerGroupEl = document.getElementById('correct-answer-group');
    const correctAnswersGroupEl = document.getElementById('correct-answers-group');
    const essayAnswerGroupEl = document.getElementById('essay-answer-group');
    
    // 题目类型切换事件
    questionTypeEl.addEventListener('change', function() {
        const questionType = this.value;
        
        // 重置所有字段的必填属性
        document.getElementById('option-a').required = false;
        document.getElementById('option-b').required = false;
        document.getElementById('correct-answer').required = false;
        document.getElementById('correct-answers').required = false;
        document.getElementById('essay-answer').required = false;
        
        // 根据题目类型显示/隐藏相应的字段
        if (questionType === 'single' || questionType === 'multiple' || questionType === 'truefalse') {
            // 显示选项和正确答案字段
            optionsGroupEl.style.display = 'block';
            if (questionType === 'single' || questionType === 'multiple') {
                document.getElementById('option-a').required = true;
                document.getElementById('option-b').required = true;
            } else if (questionType === 'truefalse') {
                // 判断题：自动设置选项为对和错
                document.getElementById('option-a').value = '对';
                document.getElementById('option-b').value = '错';
                document.getElementById('option-a').readOnly = true;
                document.getElementById('option-b').readOnly = true;
                document.getElementById('option-c').value = '';
                document.getElementById('option-d').value = '';
                document.getElementById('option-a').required = true;
                document.getElementById('option-b').required = true;
            }
            
            if (questionType === 'single' || questionType === 'truefalse') {
                // 单选题或判断题：显示单选答案选择
                correctAnswerGroupEl.style.display = 'block';
                correctAnswersGroupEl.style.display = 'none';
                essayAnswerGroupEl.style.display = 'none';
                document.getElementById('correct-answer').required = true;
            } else if (questionType === 'multiple') {
                // 多选题：显示多选答案输入
                correctAnswerGroupEl.style.display = 'none';
                correctAnswersGroupEl.style.display = 'block';
                essayAnswerGroupEl.style.display = 'none';
                document.getElementById('correct-answers').required = true;
            }
        } else if (questionType === 'essay') {
            // 解答题：显示参考答案输入
            optionsGroupEl.style.display = 'none';
            correctAnswerGroupEl.style.display = 'none';
            correctAnswersGroupEl.style.display = 'none';
            essayAnswerGroupEl.style.display = 'block';
            document.getElementById('essay-answer').required = true;
        } else {
            // 未选择类型：隐藏所有字段
            optionsGroupEl.style.display = 'block';
            correctAnswerGroupEl.style.display = 'block';
            correctAnswersGroupEl.style.display = 'none';
            essayAnswerGroupEl.style.display = 'none';
            document.getElementById('option-a').required = true;
            document.getElementById('option-b').required = true;
            document.getElementById('correct-answer').required = true;
            // 重置选项为可编辑
            document.getElementById('option-a').readOnly = false;
            document.getElementById('option-b').readOnly = false;
        }
    });
    
    addForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // 获取表单数据
        const questionType = document.getElementById('question-type').value;
        const question = document.getElementById('question-input').value;
        const explanation = document.getElementById('explanation-input').value;
        const category = document.getElementById('category').value;
        
        // 创建问题数据对象
        const questionData = {
            question,
            explanation,
            category,
            type: questionType
        };
        
        // 根据题目类型处理不同的数据
        if (questionType === 'single' || questionType === 'multiple' || questionType === 'truefalse') {
            // 处理选择题或判断题
            const optionA = document.getElementById('option-a').value;
            const optionB = document.getElementById('option-b').value;
            const optionC = document.getElementById('option-c').value;
            const optionD = document.getElementById('option-d').value;
            
            // 构建选项对象
            const options = {};
            if (optionA) options.A = optionA;
            if (optionB) options.B = optionB;
            if (optionC) options.C = optionC;
            if (optionD) options.D = optionD;
            
            questionData.options = options;
            
            // 处理正确答案
            if (questionType === 'single' || questionType === 'truefalse') {
                questionData.correctAnswer = document.getElementById('correct-answer').value;
            } else {
                questionData.correctAnswers = document.getElementById('correct-answers').value;
            }
        } else if (questionType === 'essay') {
            // 处理解答题
            questionData.referenceAnswer = document.getElementById('essay-answer').value;
        }
        
        // 添加问题
        questionManager.addQuestion(questionData);
        
        // 重置表单
        addForm.reset();
        
        // 重置表单显示状态
        optionsGroupEl.style.display = 'block';
        correctAnswerGroupEl.style.display = 'block';
        correctAnswersGroupEl.style.display = 'none';
        essayAnswerGroupEl.style.display = 'none';
        document.getElementById('option-a').required = true;
        document.getElementById('option-b').required = true;
        document.getElementById('correct-answer').required = true;
        document.getElementById('correct-answers').required = false;
        document.getElementById('essay-answer').required = false;
        // 重置选项为可编辑
        document.getElementById('option-a').readOnly = false;
        document.getElementById('option-b').readOnly = false;
        
        // 显示成功消息
        alert('题目添加成功！');
        
        // 刷新答题区域的问题列表
        if (window.reloadQuiz) {
            window.reloadQuiz();
        }
        
        // 刷新管理区域的问题列表
        if (window.renderQuestionsList) {
            window.renderQuestionsList();
        }
    });
}

// 初始化管理题目功能
function initManageQuestions() {
    const categoryFilterEl = document.getElementById('category-filter');
    const questionsListEl = document.getElementById('questions-list');
    
    // 渲染问题列表
    function renderQuestionsList() {
        const category = categoryFilterEl.value;
        const questions = questionManager.getQuestionsByCategory(category);
        
        questionsListEl.innerHTML = '';
        
        if (questions.length === 0) {
            questionsListEl.innerHTML = '<p>暂无题目</p>';
            return;
        }
        
        questions.forEach(question => {
            const questionItemEl = document.createElement('div');
            questionItemEl.className = 'question-item';
            
            // 根据题目类型生成不同的内容
            let questionContent = `<h3>${question.question}</h3>`;
            
            // 处理选项（如果有）
            if (question.options) {
                const optionsText = Object.entries(question.options)
                    .map(([key, value]) => `${key}. ${value}`)
                    .join(' | ');
                questionContent += `<p>${optionsText}</p>`;
            }
            
            // 处理正确答案
            if (question.type === 'single') {
                questionContent += `<p>正确答案：${question.correctAnswer}</p>`;
            } else if (question.type === 'multiple') {
                questionContent += `<p>正确答案：${question.correctAnswers}</p>`;
            } else if (question.type === 'essay') {
                questionContent += `<p>参考答案：${question.referenceAnswer}</p>`;
            } else {
                // 兼容旧数据
                questionContent += `<p>正确答案：${question.correctAnswer}</p>`;
            }
            
            // 添加解析和分类信息
            questionContent += `
                <p>解析：${question.explanation}</p>
                <div class="question-meta">
                    <span>分类：${question.category}</span>
                    <span>类型：${getQuestionTypeName(question.type)}</span>
                    <button class="edit-btn" data-id="${question.id}">编辑</button>
                    <button class="delete-btn" data-id="${question.id}">删除</button>
                </div>
            `;
            
            questionItemEl.innerHTML = questionContent;
            questionsListEl.appendChild(questionItemEl);
        });
        
        // 重新绑定删除事件监听
        bindDeleteEventListeners();
    }
    
    // 获取题目类型的中文名称
    function getQuestionTypeName(type) {
        switch(type) {
            case 'single': return '单选题';
            case 'multiple': return '多选题';
            case 'truefalse': return '判断题';
            case 'essay': return '解答题';
            default: return '单选题';
        }
    }
    
    // 绑定删除事件监听
    function bindDeleteEventListeners() {
        // 绑定删除按钮事件
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                if (confirm('确定要删除这个题目吗？')) {
                    questionManager.deleteQuestion(id);
                    renderQuestionsList();
                    
                    // 刷新答题区域的问题列表
                    if (window.reloadQuiz) {
                        window.reloadQuiz();
                    }
                }
            });
        });
        
        // 绑定编辑按钮事件
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                const question = questionManager.getQuestionById(id);
                if (question) {
                    editQuestion(question);
                }
            });
        });
    }
    
    // 编辑题目
    function editQuestion(question) {
        // 创建编辑表单
        let editFormHTML = `
            <div style="max-width: 600px; margin: 0 auto;">
                <h3>编辑题目</h3>
                <form id="edit-question-form">
                    <input type="hidden" id="edit-question-id" value="${question.id}">
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: bold;">题目类型</label>
                        <select id="edit-question-type" style="width: 100%; padding: 12px; font-size: 14px; border: 1px solid #ddd; border-radius: 4px;">
                            <option value="single" ${question.type === 'single' ? 'selected' : ''}>单选题</option>
                            <option value="multiple" ${question.type === 'multiple' ? 'selected' : ''}>多选题</option>
                            <option value="truefalse" ${question.type === 'truefalse' ? 'selected' : ''}>判断题</option>
                            <option value="essay" ${question.type === 'essay' ? 'selected' : ''}>解答题</option>
                        </select>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: bold;">题目内容</label>
                        <textarea id="edit-question-content" style="width: 100%; padding: 12px; height: 100px; font-size: 14px; border: 1px solid #ddd; border-radius: 4px;">${question.question}</textarea>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: bold;">分类</label>
                        <select id="edit-question-category" style="width: 100%; padding: 12px; font-size: 14px; border: 1px solid #ddd; border-radius: 4px;">
                            <option value="安装技术" ${question.category === '安装技术' ? 'selected' : ''}>安装技术</option>
                            <option value="安全" ${question.category === '安全' ? 'selected' : ''}>安全</option>
                            <option value="服务" ${question.category === '服务' ? 'selected' : ''}>服务</option>
                            <option value="综合能力测试" ${question.category === '综合能力测试' ? 'selected' : ''}>综合能力测试</option>
                        </select>
                    </div>
                    
                    <div id="edit-options-group" style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: bold;">选项 (每个选项一行)</label>
                        <textarea id="edit-question-options" style="width: 100%; padding: 12px; height: 150px; font-size: 14px; border: 1px solid #ddd; border-radius: 4px;">
                            ${question.options ? Object.entries(question.options).map(([key, value]) => `${key}. ${value}`).join('\n') : ''}
                        </textarea>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: bold;">正确答案</label>
                        <input type="text" id="edit-question-correct-answer" style="width: 100%; padding: 12px; font-size: 14px; border: 1px solid #ddd; border-radius: 4px;" value="${question.correctAnswer || question.correctAnswers || question.referenceAnswer}">
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: bold;">解析</label>
                        <textarea id="edit-question-explanation" style="width: 100%; padding: 12px; height: 80px; font-size: 14px; border: 1px solid #ddd; border-radius: 4px;">${question.explanation}</textarea>
                    </div>
                    
                    <div style="text-align: right;">
                        <button type="button" id="cancel-edit-btn" style="padding: 12px 24px; margin-right: 10px; font-size: 14px; border: 1px solid #ddd; border-radius: 4px; cursor: pointer;">取消</button>
                        <button type="submit" style="padding: 12px 24px; background-color: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: bold;">保存修改</button>
                    </div>
                </form>
            </div>
        `;
        
        // 创建模态框
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background-color: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            max-width: 90%;
            max-height: 90%;
            width: 700px;
            overflow-y: auto;
        `;
        
        modalContent.innerHTML = editFormHTML;
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // 取消按钮事件
        document.getElementById('cancel-edit-btn').addEventListener('click', function() {
            document.body.removeChild(modal);
        });
        
        // 提交表单事件
        document.getElementById('edit-question-form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const questionId = parseInt(document.getElementById('edit-question-id').value);
            const questionType = document.getElementById('edit-question-type').value;
            const questionContent = document.getElementById('edit-question-content').value;
            const questionCategory = document.getElementById('edit-question-category').value;
            const questionOptions = document.getElementById('edit-question-options').value;
            const correctAnswer = document.getElementById('edit-question-correct-answer').value;
            const explanation = document.getElementById('edit-question-explanation').value;
            
            // 解析选项
            let options = {};
            if (questionOptions.trim()) {
                const optionLines = questionOptions.trim().split('\n');
                optionLines.forEach(line => {
                    const match = line.match(/^(\w+)\.\s*(.+)$/);
                    if (match) {
                        options[match[1]] = match[2];
                    }
                });
            }
            
            // 构建更新的题目数据
            const updatedQuestionData = {
                type: questionType,
                question: questionContent,
                category: questionCategory,
                options: Object.keys(options).length > 0 ? options : undefined,
                explanation: explanation
            };
            
            // 根据题目类型设置正确答案
            if (questionType === 'single' || questionType === 'truefalse') {
                updatedQuestionData.correctAnswer = correctAnswer;
            } else if (questionType === 'multiple') {
                updatedQuestionData.correctAnswers = correctAnswer;
            } else if (questionType === 'essay') {
                updatedQuestionData.referenceAnswer = correctAnswer;
            }
            
            // 更新题目
            const success = questionManager.updateQuestion(questionId, updatedQuestionData);
            if (!success) {
                alert('更新题目失败，请重试！');
                return;
            }
            
            // 重新渲染题目列表
            renderQuestionsList();
            
            // 刷新答题区域的问题列表
            if (window.reloadQuiz) {
                window.reloadQuiz();
            }
            
            // 关闭模态框
            document.body.removeChild(modal);
            
            alert('题目编辑成功！');
        });
    }
    
    // 更新题目方法
    function updateQuestion(id, updatedData) {
        const questions = questionManager.getAllQuestions();
        const questionIndex = questions.findIndex(q => q.id === id);
        
        if (questionIndex !== -1) {
            // 更新题目数据
            questions[questionIndex] = {
                ...questions[questionIndex],
                ...updatedData
            };
            
            // 保存到本地存储
            questionManager.saveQuestions(questions);
            return true;
        }
        
        return false;
    }
    
    // 分类筛选事件
    categoryFilterEl.addEventListener('change', renderQuestionsList);
    
    // 初始渲染
    renderQuestionsList();
    
    // 导出渲染方法
    window.renderQuestionsList = renderQuestionsList;
}