//TIMER JAVASCRIPT

//set timer 600 seconds = 10 minutes
var count = 600;
//making timer global access by declaring it outside
var timer;

//stop timer
function stopTimer(){
	clearInterval(timer);
}

//timer function counting down
function startTimer(){
	timer = setInterval(function() {
	//where to write timer count down
    document.getElementById('count').innerHTML = count;
	//counting down
    count--;

    //what to do when time runs out
    if (count === 0) {
		//stop timer when time is up
        clearInterval(timer);
		//show no numbers due to time running out
        document.getElementById('count').innerHTML = '---';
        // popup message
        alert("You have elapsed the full 10 minute time. Resetting the quiz.");
		//calls quiz reset function (for the timer reset)
		resetQuiz();
		//grabs quiz form element
		const quizForm = document.getElementById('quiz');
		//resets all quiz form inputs
		quizForm.reset();
    }
	//millisecond conversion
}, 1000);
}	

//QUIZ JAVASCRIPT

//object constructor
var Quiz = function(quizDiv, answers) {

	//variables/attributes
	this.Classes = Object({
		QUESTION: "question", 
		QUESTION_TITLE: "question_title",
		QUESTION_ANSWERS: "question_answers",
		RIGHT: "right",
		WRONG: "wrong",
	});

	//identifying the HTML connection to the quiz
	this.container = document.getElementById(quizDiv);
	//array of quetions
	this.questions = [];
	//result object, will show score
	this.result = new QuizResult();
	//user answers
	this.answers = answers;

	//pushing the questions into the question array
	for (var i=0; i < this.container.children.length; i++) {
		//if the element contains the class 'question', push it into the question array
		if (this.container.children[i].classList.contains(Quiz.Classes.QUESTION)) {
			this.questions.push(this.container.children[i]);
		}
	}
};

//global version of the quiz classes to establish outside of the constructor
Quiz.Classes = Object({
    QUESTION: "question",
    QUESTION_TITLE: "question_title",
    QUESTION_ANSWERS: "question_answers",
    RIGHT: "right",
    WRONG: "wrong",
});

//check answers function
Quiz.prototype.checkAnswers = function() {
	//create new array to store results
	var questionResults = [];
	//every question, match variables of questions and answers 
	for (var i=0; i < this.questions.length; i++) {
		//write current question from array as local individual question
		var question = this.questions[i];
		//write current answer from array as local individual answer
		var answer = this.answers[i];
		//new array of user answer(s) for current question (array because checkboxes have more than one)
		var userAnswer = [];
		//pull the user inputs from the 'question_answers' element, first matching answer container
		var answerInputs = question.getElementsByClassName(Quiz.Classes.QUESTION_ANSWERS)[0].getElementsByTagName('input');
		//inupt variable for working with the individual pieces of the user input
		var input;
		//recording specific user input and pushing it to the array
		for (var j=0; j < answerInputs.length; j++) {
			//blank input variable is equal to the current portion of the user input array for a singular answer
			input = answerInputs[j];
			//if it is a selection, only push the values that are selected
			if (input.type === "checkbox" || input.type === "radio") {
				 if (input.checked) userAnswer.push(input.value);
			} else if (input.value !== '') {
				//otherwise it is a write-in && the whole string needs to be pushed as the value
				userAnswer.push(input.value);
			}
		}
		
		//simplifies singular answers from the array format
		if (userAnswer.length == 1 && !Array.isArray(answer)) {
			userAnswer = userAnswer[0];
		} 
		
		//call answer comparison for grading and pushing boolean into results array
		questionResults.push(Utils.compare(userAnswer, answer));
	}

	//send boolean array to scoring function for overall result/score
	this.result.quizScoring(questionResults);
	//returns true to ignore blank or null answers that would cause bugs
	return true;
};

//applying the right && wrong classes to the question titles based on the results
Quiz.prototype.colourTitles = function(recall) {
	//local variable for individual questions
	var question;
	//for every question, apply right or wrong class
	for (var i=0; i < this.questions.length; i++) {
		//narrows work scope for individual question
		question = this.questions[i];
		//if result of the results array is true (answered correctly) then apply the 'right' class to the question title
		if (this.result.results[i]) {
			question.getElementsByClassName(Quiz.Classes.QUESTION_TITLE)[0].classList.add(Quiz.Classes.RIGHT);
		}
		else {
			//if the result is false (answered incorrectly) then apply the 'wrong' class to the question title
			question.getElementsByClassName(Quiz.Classes.QUESTION_TITLE)[0].classList.add(Quiz.Classes.WRONG);
		}
		//writing back information as an argument after attaching colour class
		recall(this, question, i, this.result.results[i]);
	}
};

//removing the classes, opposite of previous function
Quiz.prototype.clearResults = function() {
	//local versions of variables
	var question;
	var answers;
	//for every question, remove ALL classes
	for (var i=0; i < this.questions.length; i++) {
		question = this.questions[i];
		question.getElementsByClassName(Quiz.Classes.QUESTION_TITLE)[0].classList.remove(Quiz.Classes.RIGHT);
		question.getElementsByClassName(Quiz.Classes.QUESTION_TITLE)[0].classList.remove(Quiz.Classes.WRONG);
		//the answers for this specific question
		var answers = question.getElementsByTagName('input');
		//for each answer, remove and hide all classes and elements
        for (var j = 0; j < answers.length; j++) {
			//hide colours for selections
            answers[j].parentNode.classList.remove(Quiz.Classes.RIGHT);
			answers[j].parentNode.classList.remove(Quiz.Classes.WRONG);
			//hide right answer for write-ins
            var correctAnswer = document.getElementById('inputCorrection');
				//identify id for removal of corrected answer for write-ins
				 if (correctAnswer) {
					 correctAnswer.remove();
				 }
        }
	}
	
};

//quiz result constructor + variables/attributes
var QuizResult = function() {
	//results array stores boolean values
	this.results = [];
	//number of questions
	this.totalQs = 0;
	//score variable
	this.score = 0;

};

//getting results & adding to score
QuizResult.prototype.quizScoring = function(questionResults) {
	this.results = questionResults;
	this.totalQs = this.results.length;
	this.score = 0;
	//totaling up results
	for (var i=0; i < this.results.length; i++) {
		if (this.results[i]) this.score++;
	}

};

//imported comparison function
var Utils = function() {};
Utils.compare = function(obj1, obj2) {
	if (obj1.length != obj2.length) return false;

	if (Array.isArray(obj1) && Array.isArray(obj2)) {
		for (var i=0; i < obj1.length; i++) {
			if (obj1[i] !== obj2[i]) return false;
		}
		return true;
	}
	return obj1 === obj2;
};

//quiz object
var quiz;

//display results
function showResults() {
	if (quiz.checkAnswers()) {
		//passing result info
		var quizResultElement = document.getElementById('result');
		//changeing display to make grade appear
		quizResultElement.style.display = 'block';
		//pass score as string
		document.getElementById('score').innerHTML = quiz.result.score.toString();
		//pass if more than ---
		if (quiz.result.score > 6) {
			document.getElementById('pass').innerHTML ="Pass";
		} else {
			document.getElementById('pass').innerHTML ="Fail";
		}
	//calling colour function based on handle answers argument
	quiz.colourTitles(handleAnswers);
	}
	stopTimer();
	var elapsed = 600 - count;
	document.getElementById('elapsed').innerHTML = elapsed.toString();
}

//show correct answers next to wrong ones
function handleAnswers(quiz, question, num, correct) {
    if (!correct) {
        var answers = question.getElementsByTagName('input');
        for (var i = 0; i < answers.length; i++) {
			//show correct answers for selections by adding the 'right' class to the proper selections
            if (answers[i].type === "checkbox" || answers[i].type === "radio"){ 
                if (quiz.answers[num].indexOf(answers[i].value) > -1) {
                    answers[i].parentNode.classList.add(Quiz.Classes.RIGHT);
                }
            } else {
				//show correct answers for write-ins by adding a new element on the page
                var correctAnswer = document.createElement('span');
				//adding an id to the new element for identification
				correctAnswer.id = 'inputCorrection';
				//adding the 'right' class to the element to colour it
                correctAnswer.classList.add(Quiz.Classes.RIGHT);
				//identifying the answer from the answer bank for the question number && assigns that value to the span element
                correctAnswer.innerHTML = quiz.answers[num];
				//adding spacing between input box && new element
                correctAnswer.style.marginLeft = '10px';
				//appending the new element. getting the parent node of the answer input box which is the element we want to work with 
				// then placing it after 
                answers[i].parentNode.append(correctAnswer);
            }
        }
    }
}

//clear answers, opposite of previous class, accepting the quiz, question, && question number as arguments
//no longer need whether the question is correct or not because we are clearing ALL answers and colours
function hideAnswers() {
	var question;
	var answers;
	//for every question, apply right or wrong class
	for (var i=0; i < quiz.questions.length; i++) {
		//getting the input and assigning it to answers array
		answers = question.getElementsByTagName('input');
			for (var j = 0; j < answers.length; j++) {
				//hide colours for selections
				answers[j].classList.remove('right');
				answers[j].classList.remove('wrong');
				//hide right answer for write-ins
				var correctAnswer = document.getElementById('inputCorrection');
					//identify id for removal
					 if (correctAnswer) {
						 correctAnswer.remove();
					 }
			}
	}
}

//reset quiz
function resetQuiz() {
  //change results to hide again
  var quizResultElement = document.getElementById('result');
  quizResultElement.style.display = 'none';
  
	//remove all colours and answers
	quiz.clearResults();
	
  
  //reset timer
  count = 600;
  startTimer();
}

//ON LOAD
window.onload = function() {
	//start timer
	startTimer();
	quiz = new Quiz('quiz', [
        'b',
        ['b', 'c', 'e', 'f', 'g'],
		'1990',
		'a',
		['c', 'f'],
		'd',
		'c',
		'32',
		'hyperlink',
		'extension'
    ]);
};
