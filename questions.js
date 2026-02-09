// 问题数据管理
class QuestionManager {
    constructor() {
        try {
            this.questions = this.loadQuestions();
        } catch (error) {
            console.error('初始化QuestionManager失败:', error);
            this.questions = [];
        }
    }
    
    // 从本地存储加载问题
    loadQuestions() {
        try {
            const version = '1.5'; // 版本号，用于强制更新初始数据
            const savedVersion = localStorage.getItem('questionsVersion');
            
            // 如果版本号不同或没有保存的问题，使用新的初始数据
            if (!savedVersion || savedVersion !== version) {
                localStorage.setItem('questionsVersion', version);
                // 初始问题数据
                const initialQuestions = [
                    // 测试问题
                    {
                        id: 1,
                        question: "测试单选题：1+1=?",
                        options: ["A. 1", "B. 2", "C. 3", "D. 4"],
                        correctAnswers: "B",
                        category: "测试分类",
                        type: "single",
                        explanation: "1+1=2"
                    },
                    {
                        id: 2,
                        question: "测试多选题：以下哪些是编程语言？",
                        options: ["A. JavaScript", "B. HTML", "C. CSS", "D. Python"],
                        correctAnswers: "AD",
                        category: "测试分类",
                        type: "multiple",
                        explanation: "JavaScript和Python是编程语言，HTML和CSS是标记语言"
                    }
                ];
                // 保存新的问题数据到本地存储
                localStorage.setItem('questions', JSON.stringify(initialQuestions));
                return initialQuestions;
            } else {
                const savedQuestions = localStorage.getItem('questions');
                if (savedQuestions) {
                    return JSON.parse(savedQuestions);
                } else {
                    // 如果本地存储中没有问题数据，返回空数组
                    return [];
                }
            }
        } catch (error) {
            console.error('加载问题失败:', error);
            return [];
        }
    }
    
    // 保存问题到本地存储
    saveQuestions(questions) {
        try {
            localStorage.setItem('questions', JSON.stringify(questions));
        } catch (error) {
            console.error('保存问题失败:', error);
        }
    }
    
    // 获取所有问题
    getAllQuestions() {
        return this.questions;
    }
    
    // 根据分类获取问题
    getQuestionsByCategory(category) {
        return this.questions.filter(q => q.category === category);
    }
    
    // 根据类型获取问题
    getQuestionsByType(type) {
        return this.questions.filter(q => q.type === type);
    }
    
    // 添加问题
    addQuestion(question) {
        try {
            const newId = this.questions.length > 0 ? Math.max(...this.questions.map(q => q.id)) + 1 : 1;
            question.id = newId;
            this.questions.push(question);
            this.saveQuestions(this.questions);
            return true;
        } catch (error) {
            console.error('添加问题失败:', error);
            return false;
        }
    }
    
    // 更新问题
    updateQuestion(updatedQuestion) {
        try {
            const index = this.questions.findIndex(q => q.id === updatedQuestion.id);
            if (index !== -1) {
                this.questions[index] = updatedQuestion;
                this.saveQuestions(this.questions);
                return true;
            }
            return false;
        } catch (error) {
            console.error('更新问题失败:', error);
            return false;
        }
    }
    
    // 删除问题
    deleteQuestion(id) {
        try {
            this.questions = this.questions.filter(q => q.id !== id);
            this.saveQuestions(this.questions);
            return true;
        } catch (error) {
            console.error('删除问题失败:', error);
            return false;
        }
    }
    
    // 检查问题是否存在
    exists(id) {
        return this.questions.some(q => q.id === id);
    }
    
    // 根据ID获取问题
    getQuestionById(id) {
        return this.questions.find(q => q.id === id);
    }
}

// 导出问题管理器实例
try {
    window.questionManager = new QuestionManager();
    console.log('QuestionManager初始化成功');
    console.log('问题数量:', window.questionManager.getAllQuestions().length);
} catch (error) {
    console.error('QuestionManager初始化失败:', error);
    // 创建一个空的QuestionManager实例，确保系统能够正常运行
    window.questionManager = {
        getAllQuestions: () => [],
        getQuestionsByCategory: () => [],
        getQuestionsByType: () => [],
        addQuestion: () => false,
        updateQuestion: () => false,
        deleteQuestion: () => false,
        exists: () => false,
        getQuestionById: () => null
    };
}