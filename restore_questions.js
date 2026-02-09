// 恢复问题数据
function restoreQuestions() {
    try {
        console.log('开始恢复问题数据...');

        // 检查本地存储中是否有之前的问题数据
        const questions = localStorage.getItem('questions');
        
        if (questions) {
            try {
                const parsedQuestions = JSON.parse(questions);
                console.log(`找到问题数据，数量: ${parsedQuestions.length}`);

                // 检查问题数据结构是否正确
                if (parsedQuestions.length > 0) {
                    const firstQuestion = parsedQuestions[0];
                    console.log('第一个问题的结构:', Object.keys(firstQuestion));

                    // 检查是否需要转换问题数据结构
                    if (firstQuestion.options && typeof firstQuestion.options === 'object' && !Array.isArray(firstQuestion.options)) {
                        console.log('需要转换问题数据结构...');
                        
                        // 转换旧格式（对象形式的选项）为新格式（数组形式的选项）
                        const transformedQuestions = parsedQuestions.map(q => {
                            const optionsArray = [];
                            for (const [key, value] of Object.entries(q.options)) {
                                optionsArray.push(`${key}: ${value}`);
                            }
                            return {
                                id: q.id,
                                question: q.question,
                                options: optionsArray,
                                correctAnswers: q.correctAnswer || q.correctAnswers,
                                category: q.category,
                                type: q.type || (q.correctAnswer && typeof q.correctAnswer === 'string' && q.correctAnswer.length > 1 ? 'multiple' : 'single'),
                                explanation: q.explanation
                            };
                        });

                        // 保存转换后的问题数据
                        localStorage.setItem('questions', JSON.stringify(transformedQuestions));
                        localStorage.setItem('questionsVersion', '1.5');

                        console.log(`成功转换并保存问题数据，数量: ${transformedQuestions.length}`);
                    } else {
                        console.log('问题数据结构已经正确，无需转换');
                    }
                } else {
                    console.log('问题数据为空');
                }
            } catch (parseError) {
                console.error('解析问题数据失败:', parseError);
            }
        } else {
            console.log('本地存储中没有找到问题数据');
        }
    } catch (error) {
        console.error('恢复问题数据失败:', error);
    }
}

// 检查本地存储中的所有数据
function checkLocalStorage() {
    try {
        console.log('检查本地存储中的所有数据...');

        // 检查本地存储中的所有键
        const keys = Object.keys(localStorage);
        console.log(`本地存储中的键数: ${keys.length}`);

        keys.forEach(key => {
            try {
                const value = localStorage.getItem(key);
                const parsedValue = JSON.parse(value);
                console.log(`键: ${key}`);
                if (Array.isArray(parsedValue)) {
                    console.log(`值类型: 数组，长度: ${parsedValue.length}`);
                } else if (typeof parsedValue === 'object') {
                    console.log(`值类型: 对象，属性数: ${Object.keys(parsedValue).length}`);
                } else {
                    console.log(`值类型: ${typeof parsedValue}`);
                }
                console.log(`值长度: ${value.length}`);
            } catch (error) {
                console.log(`键: ${key}`);
                console.log(`错误: 无法解析值`);
            }
        });
    } catch (error) {
        console.error('检查本地存储失败:', error);
    }
}

// 当页面加载时执行
if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
    window.onload = function() {
        console.log('页面加载完成，准备恢复问题数据...');
        checkLocalStorage();
        restoreQuestions();
    };
}