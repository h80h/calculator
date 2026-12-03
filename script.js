function add(a, b) {return +a + +b;}
function subtract(a, b) {return +a - +b;}
function multiply(a, b) {return +a * +b;}
function divide(a, b) {return +a / +b;}

function roundNum(num, decimalPlace) {
  return Math.round(num * 10 ** decimalPlace) / 10 ** decimalPlace;
}

function getALuckyPrimeBetweenZeroToNinetyNine() {
  const luckyPrimeArr = [1, 3, 7, 9, 13, 15, 21, 25, 31, 33, 37, 43, 49, 51, 63, 67, 69, 73, 75, 79, 87, 93, 99];
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  for (let i = 0; i < 10000; i++) shuffle(luckyPrimeArr);
  return luckyPrimeArr[0];
}

function startCalculator() {
  const operandsContainer = document.querySelector(
    "#outer-btns-container>div:first-child",
  );
  const operatorsContainer = document.querySelector("#operators-container");
  const operateSign = document.querySelector("#operate");
  const realTimeDisplay = document.querySelector("#real-time");
  const historyDisplay = document.querySelector("#history");
  const allClear = document.querySelector("#all-clear");
  const negation = document.querySelector("#negation");
  const percent = document.querySelector("#percent");
  const backspace = operandsContainer.querySelector("#backspace");
  const luck = document.querySelector("#luck");

  // Declare numOne, operator, numTwo and lastResult which is target output
  // that can determine whether to start a complete new operation and can be reused as numOne
  let numOne = "0";
  let operator = "";
  let numTwo = "";
  let lastResult = "";
  // Disable all event handler if isLastResultAnError is true except allClear's click event listener
  let isLastResultAnError = false;
  let btn = {};
  let btnText = "";

  function switchToAllClear() {
    backspace.parentNode.classList.add("hidden");
    allClear.parentNode.classList.remove("hidden");
    numOne = "0";
    console.log("switch to allClear");
  }

  function switchToBackspace() {
    allClear.parentNode.classList.add("hidden");
    backspace.parentNode.classList.remove("hidden");
    console.log("switch to backspace");
  }

  function Display(part) {
    this.numOne = part.querySelector(".num-one");
    this.numTwo = part.querySelector(".num-two");
    this.operator = part.querySelector(".operator");

    this.setText = function (part, content) {
      this[part].textContent = content;
    };

    this.clearDisplay = function () {
      this.setText("operator", "");
      this.setText("numTwo", "");
    };
  }

  // Declare these two parts of display for real-time operation update and history of last operation
  const realTimeDisplayObj = new Display(realTimeDisplay);
  const historyDisplayObj = new Display(historyDisplay);

  realTimeDisplayObj.removeHidden = function (part) {
    this[part].classList.remove("hidden");
    console.log(`remove hidden from ${part}`);
  };

  realTimeDisplayObj.addHidden = function (part) {
    this[part].classList.add("hidden");
    console.log(`add hidden to ${part}`);
  };

  realTimeDisplayObj.hideDisplay = function () {
    this.addHidden("operator");
    this.addHidden("numTwo");
  };

  realTimeDisplayObj.clearAndHideDisplay = function () {
    this.clearDisplay();
    this.hideDisplay();
  };

  historyDisplayObj.updateDisplay = function () {
    this.setText("numOne", numOneObj.displayedValue || numOne);
    this.setText("operator", operator);
    // numTwo must be edited before operating
    this.setText("numTwo", numTwoObj.displayedValue);
  };

  historyDisplayObj.clearAllDisplay = function () {
    this.clearDisplay();
    this.setText("numOne", "");
  };

  function Operand(name, value) {
    this.name = name;
    // value of operand without percent sign attached
    this.value = value;
    this.displayedValue = "";
    this.hasPercent = 0;
    this.concatDigitBase = function () {
      if (this.value === "0") {
        if (btnText === "0") {
          console.log("do nothing");
          return;
        } else if (btnText === ".") {
          this.value = "0.";
        } else this.value = btnText;
      } else this.value += btnText;
    };

    this.define = function () {
      if (!this.value.includes(".") || btnText !== ".") {
        if (btn === luck) {
          const luckyPrime = String(getALuckyPrimeBetweenZeroToNinetyNine());
          this.value = luckyPrime;
        } else if (btn === backspace) {
          // User can undo under some limit
          if (this.displayedValue.at(-1) === ")") {
            this.displayedValue = this.displayedValue.slice(2, -1);
            this.value = this.value.slice(1);
          } else if (this.hasPercent) {
            this.displayedValue = this.displayedValue.slice(0, -1);
            this.hasPercent--;
            if (this.name === "numOne" && this.displayedValue === "0")
              switchToAllClear();
          } else {
            if (this.delete() === false) {
              this.value = this.value.slice(0, -1);
              this.displayedValue = this.value;
              if (this.name === "numTwo" && this.displayedValue === "") {
                realTimeDisplayObj.addHidden("numTwo");
              }
            }
          }
          // Operand can be negated and added percent sign while being defined
          // this part decide the raw value before attaching percent sign and parentheses for negative
        } else if (btn === negation) {
          // this case explains why not to set "0" as numTwo's default value
          if (this.value && this.value !== "0") {
            if (this.value[0] !== "-") {
              this.value = "-" + this.value;
            } else {
              this.value = this.value.slice(1);
            }
            console.log(`negate ${this.name}`);
          } else return;
        } else if (btn === percent) {
          if (this.value) {
            this.hasPercent++;
            console.log(`add percent to ${this.name}`);
          } else return;
        } else {
          if (!this.hasPercent) {
            this.concatDigit();
            if (this.value === "0") return;
            if (this.value === "add 0") this.value = "0";
          } else return;
        }

        // this part decide the final look to display
        if (btn !== backspace) {
          if (this.value[0] === "-") {
            this.displayedValue = `(${this.value})`;
          } else {
            this.displayedValue = this.value;
          }

          if (this.hasPercent) {
            this.displayedValue = `${this.displayedValue}${"%".repeat(this.hasPercent)}`;
          }
        }

        console.log(
          `set ${this.name} to ${this.displayedValue} (${this.hasPercent} * %)`,
        );
        realTimeDisplayObj.setText(this.name, this.displayedValue);
      }
    };

    this.reset = function () {
      this.value = "";
      this.hasPercent = 0;
      this.displayedValue = "";
    };
  }

  // Declare operand obj for numOne & numTwo
  // to edit the value and how it looks on display for each user interaction
  const numOneObj = new Operand("numOne", numOne);
  const numTwoObj = new Operand("numTwo", numTwo);

  numOneObj.concatDigit = numOneObj.concatDigitBase;
  numTwoObj.concatDigit = function () {
    if (this.value === "") {
      if (btnText === ".") {
        this.value = "0.";
      } else if (btnText === "0") {
        this.value = "add 0";
      } else {
        this.value = btnText;
      }
    } else numTwoObj.concatDigitBase();
  };

  numOneObj.delete = function () {
    function truncateENotation(operand, indexOfE) {
      operand.value = operand.value.slice(0, indexOfE);
      operand.displayedValue = operand.value;
    }
    if (
      this.value.length === 1 ||
      this.value == "0." ||
      (this.value[0] === "-" && this.value.length === 2)
    ) {
      this.value = "0";
      this.displayedValue = "0";
      switchToAllClear();
    } else if (this.value.at(-2) === "e") {
      truncateENotation(this, -2);
    } else if (this.value.slice(-3, -1) === "e-") {
      truncateENotation(this, -3);
    } else {
      return false;
    }
  };

  numTwoObj.delete = function () {
    if (this.value === "") {
      operator = "";
      realTimeDisplayObj.setText("operator", "");
      realTimeDisplayObj.addHidden("operator");
      if (historyDisplayObj.numOne.textContent) {
        historyDisplayObj.clearAllDisplay();
      }
      if (numOneObj.value === "0" && numOneObj.value.length === 1) {
        switchToAllClear();
      }
    } else {
      return false;
    }
  };

  // Convert percent sign to get computable numbers as final operands
  function setFinalOperands() {
    console.log(`numTwo: ${numTwo}`);
    console.log(`numTwoObj.value: ${numTwoObj.value}`);
    console.log(`numTwoObj.displayedValue: ${numTwoObj.displayedValue}`);
    if (numOneObj.value != 0) {
      numOne = numOneObj.value;
      if (numOneObj.hasPercent) {
        numOne /= 100 ** numOneObj.hasPercent;
      }
      console.log("set final numOne");
    }

    if (numTwo === 0 || numTwo === "0") return;
    else {
      numTwo = numTwoObj.value;
      if (numTwoObj.hasPercent) {
        numTwo /= 100 ** numTwoObj.hasPercent;
      }
      console.log("set final numTwo");
    }
  }

  function operate(numOne, numTwo, operator) {
    const operation =
      operator === "+"
        ? add
        : operator === "-"
          ? subtract
          : operator === "×"
            ? multiply
            : operator === "÷"
              ? divide
              : undefined;
              
    // Display "Error" when user try to divide a num by 0
    if (operation === divide && numTwo == 0) {
      isLastResultAnError = true;
      switchToAllClear();
      return "Error";
    }

    const result = operation(numOne, numTwo);
    const resultStr = String(result);
    console.log(`result: ${result}`);

    // Declare lengthOfInt and eTimes to help with truncating the result to output
    let lengthOfInt;
    let eTimes;
    let output;

    // Set proper tools for truncating
    if (!resultStr.includes("e+") && !resultStr.includes("e-")) {
      lengthOfInt = String(Math.floor(result < 0 ? -result : result)).length;
    } else {
      eTimes = +resultStr.slice(resultStr.indexOf("e") + 1);
      console.log(`eTimes: ${eTimes}`);
    }

    // the result will overflow the display if its length is longer than 11 chars
    // reserve a slot for next operator, so limit the display of result to 10 chars at most (excluding decimal point)
    if (resultStr.length > 10) {
      if (eTimes) {
        // Truncate the e notation by round the real number on its left side
        // Round to 4 decimal place to not overflow the display
        let roundedResult = roundNum(result / 10 ** eTimes, 4);
        if (roundedResult === 10) {
          roundedResult = 1;
          eTimes++;
        }
        output = roundedResult + `e${eTimes}`;
      } else if (lengthOfInt > 10) {
        // Round the result into an e notation
        output =
          roundNum(result / 10 ** (lengthOfInt - 1), 6) + `e${lengthOfInt - 1}`;
      } else {
        output = roundNum(result, 10 - lengthOfInt);
      }
    } else {
      if (eTimes > 0) {
        output =
          resultStr.slice(0, resultStr.indexOf("e") + 1) +
          resultStr.slice(resultStr.indexOf("e") + 2);
      } else {
        output = resultStr;
      }
    }

    console.log(`output: ${output}`);
    return String(output);
  }

  function operateAndUpdateHistory() {
    setFinalOperands();
    console.log(`numOne: ${numOne}, operator: ${operator}, numTwo: ${numTwo}`);
    console.log(
      `numOneObj.displayedValue: ${numOneObj.displayedValue} numTwoObj.displayedValue: ${numTwoObj.displayedValue}`,
    );
    lastResult = operate(numOne, numTwo, operator);
    console.log(
      `${numOneObj.displayedValue || numOne} ${operator} ${numTwoObj.displayedValue}`,
    );
    historyDisplayObj.updateDisplay();
    realTimeDisplayObj.setText("numOne", lastResult);
    // start a new operation with lastResult as numOne
    setLastResultAsNumOne();
  }

  function resetLastResultAndNumTwo() {
    lastResult = "";
    numTwo = "";
    numTwoObj.reset();
    realTimeDisplayObj.setText("numTwo", "");
  }

  function resetOperationAndClearHistory() {
    numOne = "0";
    operator = "";
    resetLastResultAndNumTwo();
    historyDisplayObj.clearAllDisplay();
  }

  function setLastResultAsNumOne() {
    numOne = lastResult;
    numOneObj.value = lastResult;
    numOneObj.hasPercent = 0;
    numOneObj.displayedValue = lastResult;
    console.log("set lastResult as numOne")
  }

  function allClearCalculator() {
    resetOperationAndClearHistory();
    isLastResultAnError = false;
    numOneObj.reset();
    numOneObj.value = "0";
    realTimeDisplayObj.clearAndHideDisplay();
    realTimeDisplayObj.setText("numOne", "0");
    console.log("All clear!");
  }

  // Let user input operation which is formed by numOne, numTwo and operator
  // Create two event listeners for readability
  // This for operands, next for operator
  operandsContainer.addEventListener("click", (e) => {
    if (
      e.target === operandsContainer ||
      e.target.classList[0] === "btns-container" ||
      e.target === allClear ||
      isLastResultAnError
    ) {
      return;
    }

    btn = e.target;
    btnText = btn.textContent;

    // if clicking digit buttons right after operating
    // start a new operation with all variables being reset
    // else if it's the negation button being clicked
    // use lastResult as numOne which was set after clicking operateSign
    // and reset other variables of operation and clear history
    if (lastResult) {
      if (btn !== negation && btn !== percent) allClearCalculator();
      else resetOperationAndClearHistory();
    }

    // numOne can be defined before operand doesn't exist
    // numTwo can be defined before a new triggered operating
    if (!operator) {
      numOneObj.define();
      if (numOneObj.value !== "0" || numOneObj.displayedValue === "0%") {
        switchToBackspace();
      }
      console.log(`realtime numOne: ${numOne}`);
    } else {
      numTwoObj.define();
      if (numTwoObj.value) {
        realTimeDisplayObj.removeHidden("numTwo");
      }
      console.log(`realtime numTwo: ${numTwo}`);
    }
  });

  // Let user choose operator for new operation of which numOne may be entered by user
  // or may be lastResult of operating triggered by pressing operateSign
  // or may be lastResult of operating triggered by entering an extra operator to an operation
  operatorsContainer.addEventListener("click", (e) => {
    if (e.target.classList[0] !== "operator" || isLastResultAnError) return;

    const btn = e.target;
    const btnText = btn.id;
    // numOne got set to be lastResult after operating
    // if select operator without clicking digit button first after operating
    // start a new operation with lastResult as numOne
    // and reset the lastResult, numTwo
    // and Reassign operator according to the clicked .operator
    if (numTwoObj.value) {
      if (lastResult) {
        historyDisplayObj.clearAllDisplay();
      } else {
        // Auto operate if user enters extra operator when numTwo exists
        console.log("operating triggered by extra operator:");
        operateAndUpdateHistory();
        if (isLastResultAnError) {
          realTimeDisplayObj.clearAndHideDisplay();
          return;
        }
        realTimeDisplayObj.addHidden("numTwo");
      }
      resetLastResultAndNumTwo();
      switchToBackspace();
    }

    // this case also explains why not to set "0" as numTwo's default value
    if (!numTwoObj.value && !operator) switchToBackspace();
    if (!operator) {
      console.log(`numOne: ${numOne}`);
      console.log(`numOneObj.value: ${numOneObj.value}`);
      console.log(`numOneObj.displayedValue: ${numOneObj.displayedValue}`);
    }

    // operator should be alterable before user enters numTwo even without backspace button
    operator = btnText;
    realTimeDisplayObj.setText("operator", operator);
    realTimeDisplayObj.removeHidden("operator");
    console.log(`set ${operator} as operator`);
  });

  // Let user manually trigger the operating
  operateSign.addEventListener("click", () => {
    // the calculator only operates when numOne, numTwo and operator all exist
    // if numTwo is set to be some value according to which digit button got pressed
    // and it starts to exist, then operator absolutely exists
    // if operator exists, then numOne absolutely exists
    if (!numTwoObj.value || isLastResultAnError) return;
    console.log("operating triggered by user:");
    operateAndUpdateHistory();
    realTimeDisplayObj.clearAndHideDisplay();
    switchToAllClear();
  });

  //Let user manually reset whole calculator
  allClear.addEventListener("click", () => {
    allClearCalculator();
  });
}

startCalculator();