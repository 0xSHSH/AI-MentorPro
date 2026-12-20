import type { Lesson } from "./study";
function q(prompt: string, choices: string[], answer: number, why: string) {
  return { prompt, choices, answer, why };
}
function unit(
  title: string,
  body: string,
  example: string,
  takeaway: string,
  questions: Lesson["questions"],
  challenge: string,
  hint: string,
  solution: string,
): Lesson {
  return {
    title,
    body,
    example,
    takeaway,
    questions,
    challenge,
    hint,
    solution,
  };
}
export const catalog = [
  {
    id: "python",
    title: "Python foundations",
    lessons: [
      unit(
        "Values and variables",
        "Python binds a name to a value with =. Text goes inside quotes. Numbers support arithmetic, while adding two strings joins them. Convert text with int() before doing whole-number arithmetic.",
        'price = 8\ncount = int("3")\nprint(price * count)  # 24',
        "Convert numeric input before calculating.",
        [
          q(
            'What does "2" + "3" produce?',
            ["5", '"23"', "6", "An empty string"],
            1,
            "Both values are strings, so + joins them.",
          ),
          q(
            "Which expression gives the integer 12?",
            ['"1" + 2', '"3" * 4', 'int("3") * 4', "12 / 2"],
            2,
            "int converts the string to a number before multiplication.",
          ),
        ],
        "Calculate the cost of five tickets at 9 each when the ticket count arrives as text.",
        "Convert the count once.",
        'count = int("5")\nprint(count * 9)  # 45',
      ),
      unit(
        "Making decisions",
        "A comparison produces True or False. An if statement runs its indented block only when the condition holds. Use elif to check another condition and else for everything left over. The first matching branch wins.",
        'score = 70\nif score >= 70:\n    print("Pass")\nelse:\n    print("Retry")',
        "Test boundary values as well as typical inputs.",
        [
          q(
            "What happens for a score of 70 in the example?",
            ["Pass", "Retry", "Both", "Neither"],
            0,
            "The comparison includes equality.",
          ),
          q(
            "Which operator tests equality?",
            ["=", "=>", "!=", "=="],
            3,
            "A double equals compares two values.",
          ),
        ],
        "Print Free for ages under 5 and Ticket otherwise.",
        "Check the exact age of 5.",
        'if age < 5:\n    print("Free")\nelse:\n    print("Ticket")',
      ),
      unit(
        "Loops and lists",
        "A list groups values in order. A for loop visits each item once. Place an accumulator before the loop so earlier work survives each iteration. A list starts at index 0.",
        "prices = [4, 8, 3]\ntotal = 0\nfor price in prices:\n    total += price\nprint(total)  # 15",
        "Initialize once, then update inside the loop.",
        [
          q(
            "What is prices[1]?",
            ["4", "8", "3", "15"],
            1,
            "Index 1 is the second element.",
          ),
          q(
            "What does total become for an empty list?",
            ["None", "1", "0", "An error"],
            2,
            "The initial value stays unchanged.",
          ),
        ],
        "Sum only the prices above 4.",
        "Put a condition inside the loop.",
        "total = 0\nfor price in prices:\n    if price > 4:\n        total += price\nprint(total)  # 8",
      ),
    ],
  },
  {
    id: "sql",
    title: "SQL essentials",
    lessons: [
      unit(
        "Select the right columns",
        "A table stores rows with named columns. SELECT chooses the columns to return and FROM identifies the table. Selecting explicit names keeps your result stable as the table grows.",
        "SELECT name, price FROM books;",
        "Select the fields you need.",
        [
          q(
            "Which clause names the table?",
            ["WHERE", "FROM", "LIMIT", "AS"],
            1,
            "FROM identifies the source.",
          ),
          q(
            "How many columns does the example return?",
            ["1", "3", "2", "All"],
            2,
            "The projection contains name and price.",
          ),
        ],
        "List only the title column of films.",
        "Replace both the selection and the table.",
        "SELECT title FROM films;",
      ),
      unit(
        "Filter and sort",
        "WHERE filters rows before sorting. ORDER BY defaults to ascending order. Use DESC to see the largest values first and LIMIT to bound the result. Add a unique tie breaker for predictable results.",
        "SELECT name FROM books WHERE price < 20 ORDER BY price DESC, id LIMIT 3;",
        "Filter before you rank.",
        [
          q(
            "Which price qualifies?",
            ["20", "22", "19", "30"],
            2,
            "The strict less-than excludes 20.",
          ),
          q(
            "Which keyword puts higher prices first?",
            ["DESC", "ASC", "GROUP", "AND"],
            0,
            "DESC means descending order.",
          ),
        ],
        "Show two cheapest books that are in stock.",
        "Use stock > 0.",
        "SELECT name FROM books WHERE stock > 0 ORDER BY price, id LIMIT 2;",
      ),
      unit(
        "Summarize groups",
        "GROUP BY forms one group for each distinct key. COUNT(*) counts rows including those containing nulls. HAVING filters the groups after aggregation, while WHERE filters individual input rows.",
        "SELECT genre, COUNT(*) FROM books GROUP BY genre HAVING COUNT(*) >= 3;",
        "Use HAVING for aggregate conditions.",
        [
          q(
            "How many result rows per qualifying genre?",
            ["All books", "3", "0", "1"],
            3,
            "Each group creates a single result row.",
          ),
          q(
            "Which counts every row?",
            ["COUNT(*)", "SUM(price)", "MAX(id)", "AVG(stock)"],
            0,
            "COUNT(*) includes rows with missing values.",
          ),
        ],
        "Find each genre’s average price.",
        "Group by genre and average the price.",
        "SELECT genre, AVG(price) FROM books GROUP BY genre;",
      ),
    ],
  },
  {
    id: "web",
    title: "Web development",
    lessons: [
      unit(
        "Structure with HTML",
        "HTML elements describe meaning. Use main for the primary content, a heading for its title and a button for an action. Native buttons support keyboard activation and focus without extra JavaScript.",
        "<main><h1>Daily tasks</h1><button>Add task</button></main>",
        "Choose elements for their behavior and meaning.",
        [
          q(
            "Which element should trigger an action?",
            ["div", "span", "button", "p"],
            2,
            "Buttons include keyboard behavior.",
          ),
          q(
            "Which element identifies primary content?",
            ["aside", "main", "footer", "nav"],
            1,
            "Main identifies the main landmark.",
          ),
        ],
        "Write a heading and a button for a timer.",
        "Give the button a clear action verb.",
        "<h1>Timer</h1><button>Start timer</button>",
      ),
      unit(
        "Layout with CSS",
        "Selectors target elements. A class selector begins with a dot. Flexbox places direct children along one axis, with a horizontal row by default. Use gap to add space between items and flex-wrap to accommodate narrow screens.",
        ".tools { display: flex; gap: 12px; flex-wrap: wrap; }",
        "Use wrapping to keep controls usable on small screens.",
        [
          q(
            "What does .tools select?",
            ["A class", "An id", "A tag", "Only buttons"],
            0,
            "The dot denotes a class.",
          ),
          q(
            "Which property sets space between flex items?",
            ["color", "width", "gap", "font"],
            2,
            "Gap separates adjacent items.",
          ),
        ],
        "Stack controls vertically with 8 pixels between them.",
        "Change flex-direction.",
        ".tools { display: flex; flex-direction: column; gap: 8px; }",
      ),
      unit(
        "Respond to interaction",
        "JavaScript can select an element and register a function for a browser event. Attach listeners after the elements exist. Assign textContent to update a label without parsing user input as HTML.",
        'const button = document.querySelector("button");\nbutton.addEventListener("click", () => { button.textContent = "Saved"; });',
        "Use event listeners for behavior and textContent for plain text.",
        [
          q(
            "When does the label change?",
            ["On page load", "On click", "On scroll", "Never"],
            1,
            "The callback runs on click.",
          ),
          q(
            "Which property displays plain text?",
            ["style", "innerHTML", "href", "textContent"],
            3,
            "textContent treats markup as text.",
          ),
        ],
        "Count clicks and show the running total on the button.",
        "Keep a variable outside the handler.",
        'let count = 0;\nbutton.addEventListener("click", () => { button.textContent = String(++count); });',
      ),
    ],
  },
];
