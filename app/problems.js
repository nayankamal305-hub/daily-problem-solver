// Problem bank. One problem is picked per day by date, so everyone gets the
// same problem on the same day. Keep answers short: a number or a few words.
const PROBLEMS = [
  {
    category: "Math",
    title: "Train speed",
    question: "A 240 m long train crosses a pole in 12 seconds. What is its speed in km/h?",
    hint: "Speed = distance / time, then convert m/s to km/h (multiply by 3.6).",
    answer: "72",
    solution: "Speed = 240 / 12 = 20 m/s. In km/h: 20 x 3.6 = 72 km/h."
  },
  {
    category: "Logic",
    title: "Odd one out",
    question: "Which number does not belong: 3, 5, 11, 14, 17, 23?",
    hint: "Look at what five of them have in common.",
    answer: "14",
    solution: "All except 14 are prime numbers. 14 = 2 x 7."
  },
  {
    category: "Coding",
    title: "Array sum",
    question: "In JavaScript, what does [1, 2, 3, 4].reduce((a, b) => a + b, 10) return?",
    hint: "The second argument to reduce is the starting value.",
    answer: "20",
    solution: "The accumulator starts at 10, then adds 1+2+3+4 = 10, giving 20."
  },
  {
    category: "Aptitude",
    title: "Work together",
    question: "A can finish a job in 6 days, B in 12 days. Working together, how many days do they need?",
    hint: "Add their per-day work rates.",
    answer: "4",
    solution: "A does 1/6 per day, B does 1/12. Together 1/6 + 1/12 = 1/4 per day, so 4 days."
  },
  {
    category: "Math",
    title: "Next in series",
    question: "What comes next: 2, 6, 12, 20, 30, ?",
    hint: "Look at the differences between consecutive terms.",
    answer: "42",
    solution: "Differences are 4, 6, 8, 10, so the next difference is 12: 30 + 12 = 42."
  },
  {
    category: "Logic",
    title: "Socks in the dark",
    question: "A drawer has 10 black and 10 white socks, all mixed. In the dark, how many socks must you pull out to guarantee a matching pair?",
    hint: "The worst case is pulling one of each colour first.",
    answer: "3",
    solution: "Two socks could be one black and one white. The third sock must match one of them, so 3 socks guarantee a pair."
  },
  {
    category: "Coding",
    title: "Truthy check",
    question: "In JavaScript, what does Boolean('0') return: true or false?",
    hint: "Any non-empty string is truthy.",
    answer: "true",
    solution: "'0' is a non-empty string, so Boolean('0') is true. Only the empty string is falsy."
  },
  {
    category: "Aptitude",
    title: "Percentage puzzle",
    question: "A price rises by 20% and then falls by 20%. The final price is what percent of the original?",
    hint: "Take 100 as the starting price.",
    answer: "96",
    solution: "100 -> 120 after +20%, then 120 x 0.8 = 96. Final price is 96% of the original."
  },
  {
    category: "Math",
    title: "Simple interest",
    question: "Rs 5,000 is invested at 8% simple interest per year. What is the interest after 3 years (in rupees)?",
    hint: "SI = P x R x T / 100.",
    answer: "1200",
    solution: "SI = 5000 x 8 x 3 / 100 = Rs 1,200."
  },
  {
    category: "Logic",
    title: "Two doors",
    question: "You face two guards: one always lies, one always tells the truth. You may ask one question to find the safe door. Do you ask each guard about the other guard's answer? (yes/no)",
    hint: "Embedding one guard's view inside the other's cancels the lie.",
    answer: "yes",
    solution: "Ask either guard which door the OTHER would call safe, then pick the opposite. The two perspectives always combine into one lie."
  },
  {
    category: "Coding",
    title: "String reverse",
    question: "What does 'hello'.split('').reverse().join('') return in JavaScript?",
    hint: "Split into characters, reverse the array, join back.",
    answer: "olleh",
    solution: "split gives ['h','e','l','l','o'], reverse gives ['o','l','l','e','h'], join gives 'olleh'."
  },
  {
    category: "Aptitude",
    title: "Average speed",
    question: "You drive 60 km at 30 km/h and return the same 60 km at 60 km/h. What is your average speed for the whole trip in km/h?",
    hint: "Average speed = total distance / total time. It is NOT 45.",
    answer: "40",
    solution: "Time out = 2 h, time back = 1 h, total 3 h for 120 km: 120 / 3 = 40 km/h."
  },
  {
    category: "Math",
    title: "Prime count",
    question: "How many prime numbers are there between 1 and 20?",
    hint: "List them: 2, 3, 5, 7, ...",
    answer: "8",
    solution: "2, 3, 5, 7, 11, 13, 17, 19 - that is 8 primes."
  },
  {
    category: "Logic",
    title: "Clock angle",
    question: "What is the angle in degrees between the hour and minute hands at 3:00?",
    hint: "Each hour mark is 30 degrees apart.",
    answer: "90",
    solution: "At 3:00 the minute hand is at 12 and the hour hand at 3, three marks apart: 3 x 30 = 90 degrees."
  },
  {
    category: "Coding",
    title: "Type coercion",
    question: "In JavaScript, what is '5' + 3? Answer with the exact value (it is a string).",
    hint: "The + operator prefers string concatenation when one side is a string.",
    answer: "53",
    solution: "'5' + 3 converts 3 to a string and concatenates: '53'."
  },
  {
    category: "Aptitude",
    title: "Ratio split",
    question: "Divide Rs 840 between A and B in the ratio 3:4. How much does B get (in rupees)?",
    hint: "Total parts = 7.",
    answer: "480",
    solution: "Each part is 840 / 7 = 120. B gets 4 parts: 4 x 120 = Rs 480."
  },
  {
    category: "Math",
    title: "Square root",
    question: "If x^2 = 625, what is the positive value of x?",
    hint: "25 x 25 = ?",
    answer: "25",
    solution: "sqrt(625) = 25, since 25 x 25 = 625."
  },
  {
    category: "Logic",
    title: "Days of the week",
    question: "The day after tomorrow is Wednesday. What day is it today? (one word, lowercase)",
    hint: "Work backwards two days.",
    answer: "monday",
    solution: "Wednesday minus two days is Monday."
  },
  {
    category: "Coding",
    title: "Loop count",
    question: "How many times does this loop run? for (let i = 1; i <= 5; i = i + 2) {}",
    hint: "i takes values 1, 3, 5.",
    answer: "3",
    solution: "i = 1, then 3, then 5, then 7 stops the loop. It runs 3 times."
  },
  {
    category: "Aptitude",
    title: "Profit percent",
    question: "A shopkeeper buys a pen for Rs 40 and sells it for Rs 50. What is the profit percent?",
    hint: "Profit% = profit / cost price x 100.",
    answer: "25",
    solution: "Profit = 10 on a cost of 40: 10/40 x 100 = 25%."
  },
  {
    category: "Math",
    title: "Factorial",
    question: "What is 5! (5 factorial)?",
    hint: "5 x 4 x 3 x 2 x 1.",
    answer: "120",
    solution: "5! = 5 x 4 x 3 x 2 x 1 = 120."
  },
  {
    category: "Logic",
    title: "Missing letter",
    question: "Which letter continues the pattern: A, C, F, J, ? (single uppercase letter)",
    hint: "The gaps grow by one each time.",
    answer: "O",
    solution: "Gaps are +2, +3, +4, so next is +5: J + 5 = O."
  },
  {
    category: "Coding",
    title: "Falsy values",
    question: "How many of these are falsy in JavaScript: 0, '', null, undefined, NaN, false, 'false'?",
    hint: "'false' is a non-empty string.",
    answer: "6",
    solution: "0, '', null, undefined, NaN and false are falsy (6). The string 'false' is truthy."
  },
  {
    category: "Aptitude",
    title: "Time and speed",
    question: "A bus covers 180 km in 3 hours. At the same speed, how long will it take to cover 300 km (in hours)?",
    hint: "Find the speed first.",
    answer: "5",
    solution: "Speed = 180/3 = 60 km/h. Time for 300 km = 300/60 = 5 hours."
  },
  {
    category: "Math",
    title: "LCM",
    question: "What is the least common multiple of 4, 6 and 8?",
    hint: "Check multiples of 8.",
    answer: "24",
    solution: "Multiples of 8: 8, 16, 24. 24 is also divisible by 4 and 6, so LCM = 24."
  },
  {
    category: "Logic",
    title: "Age puzzle",
    question: "Ten years ago Kamal was 10. How old will he be ten years from now?",
    hint: "Find his current age first.",
    answer: "30",
    solution: "He is 20 now, so in ten years he will be 30."
  },
  {
    category: "Coding",
    title: "Index find",
    question: "In JavaScript, what does [10, 20, 30].indexOf(20) return?",
    hint: "Indexing starts at 0.",
    answer: "1",
    solution: "20 is the second element, so indexOf returns 1."
  },
  {
    category: "Aptitude",
    title: "Mixture",
    question: "A 10 L mixture has milk and water in ratio 3:2. How many litres of water does it contain?",
    hint: "Total parts = 5.",
    answer: "4",
    solution: "Water is 2 of 5 parts: 10 x 2/5 = 4 litres."
  },
  {
    category: "Math",
    title: "Triangle angles",
    question: "Two angles of a triangle are 45 and 65 degrees. What is the third angle (in degrees)?",
    hint: "Angles of a triangle add to 180.",
    answer: "70",
    solution: "180 - 45 - 65 = 70 degrees."
  },
  {
    category: "Logic",
    title: "Weighing coins",
    question: "You have 9 identical coins; one is heavier. Using a balance scale, what is the minimum number of weighings that guarantees finding it?",
    hint: "Split into three groups each time.",
    answer: "2",
    solution: "Weigh 3 vs 3 to find the heavy group, then 1 vs 1 within it. Two weighings always suffice."
  },
  {
    category: "Coding",
    title: "Ternary",
    question: "In JavaScript, what does (7 % 2 === 0) ? 'even' : 'odd' evaluate to?",
    hint: "7 mod 2 is 1.",
    answer: "odd",
    solution: "7 % 2 = 1, so the condition is false and the expression is 'odd'."
  },
  {
    category: "Aptitude",
    title: "Discount",
    question: "A shirt marked at Rs 800 is sold at 15% discount. What is the selling price (in rupees)?",
    hint: "You pay 85% of the marked price.",
    answer: "680",
    solution: "800 x 0.85 = Rs 680."
  },
  {
    category: "Math",
    title: "Powers of two",
    question: "What is 2^10?",
    hint: "2^5 = 32.",
    answer: "1024",
    solution: "2^10 = 1024."
  },
  {
    category: "Logic",
    title: "Brothers and sisters",
    question: "A girl has as many brothers as sisters. Each brother has twice as many sisters as brothers. How many siblings are there in total?",
    hint: "Try small numbers: b brothers, g sisters.",
    answer: "7",
    solution: "4 girls and 3 boys. A girl has 3 sisters and 3 brothers; a boy has 4 sisters and 2 brothers. Total 7 siblings."
  },
  {
    category: "Coding",
    title: "JSON parse",
    question: "What does JSON.parse('[1,2,3]').length return in JavaScript?",
    hint: "JSON.parse turns the string into a real array.",
    answer: "3",
    solution: "The string parses to the array [1, 2, 3], whose length is 3."
  },
  {
    category: "Aptitude",
    title: "Pipes",
    question: "Pipe A fills a tank in 4 hours, pipe B empties it in 8 hours. With both open, how many hours to fill the tank?",
    hint: "Net fill rate per hour.",
    answer: "8",
    solution: "Net rate = 1/4 - 1/8 = 1/8 of the tank per hour, so 8 hours."
  },
  {
    category: "Math",
    title: "Remainder",
    question: "What is the remainder when 123456 is divided by 9? (Hint: digit sum trick)",
    hint: "A number mod 9 equals its digit sum mod 9.",
    answer: "3",
    solution: "Digit sum = 1+2+3+4+5+6 = 21, and 21 mod 9 = 3."
  },
  {
    category: "Logic",
    title: "Calendar repeat",
    question: "If today is Friday, what day will it be in 100 days? (one word, lowercase)",
    hint: "Only the remainder mod 7 matters.",
    answer: "sunday",
    solution: "100 mod 7 = 2. Friday + 2 days = Sunday."
  },
  {
    category: "Coding",
    title: "Spread operator",
    question: "In JavaScript, what is Math.max(...[4, 9, 2, 7])?",
    hint: "The spread passes array items as separate arguments.",
    answer: "9",
    solution: "Math.max(4, 9, 2, 7) = 9."
  },
  {
    category: "Aptitude",
    title: "Probability",
    question: "A bag has 3 red and 2 blue balls. One ball is drawn at random. What is the probability (in percent) that it is red?",
    hint: "Favourable outcomes over total outcomes.",
    answer: "60",
    solution: "3 red out of 5 total: 3/5 = 0.6 = 60%."
  },
  {
    category: "Math",
    title: "Marked price",
    question: "A shopkeeper marks an item 40% above cost and then gives a 10% discount. What is the profit percent?",
    hint: "Take cost as 100, apply the markup, then the discount.",
    answer: "26",
    solution: "Cost 100, marked 140, sold at 140 x 0.9 = 126. Profit = 26%."
  },
  {
    category: "Math",
    title: "Odd average",
    question: "What is the average of the first 10 odd numbers?",
    hint: "The sum of the first n odd numbers is n squared.",
    answer: "10",
    solution: "Sum of first 10 odd numbers = 10 x 10 = 100. Average = 100 / 10 = 10."
  },
  {
    category: "Math",
    title: "LCM",
    question: "What is the LCM of 12 and 18?",
    hint: "Prime factors: 12 = 2^2 x 3, 18 = 2 x 3^2.",
    answer: "36",
    solution: "LCM = 2^2 x 3^2 = 4 x 9 = 36."
  },
  {
    category: "Logic",
    title: "Age puzzle",
    question: "Ravi is 3 times as old as his son. In 12 years he will be twice as old as his son. How old is the son now?",
    hint: "Set up 3x + 12 = 2(x + 12).",
    answer: "12",
    solution: "3x + 12 = 2x + 24, so x = 12. The son is 12 now (Ravi is 36; in 12 years 48 = 2 x 24)."
  },
  {
    category: "Logic",
    title: "Clock overlap",
    question: "How many times do the hour and minute hands of a clock overlap in 12 hours?",
    hint: "They overlap about every 65 minutes, not every 60.",
    answer: "11",
    solution: "The hands overlap 11 times in 12 hours (roughly every 65.45 minutes): about 12:00, 1:05, 2:11, and so on."
  },
  {
    category: "Logic",
    title: "Family tree",
    question: "A is B's sister. C is B's mother. D is C's father. How is A related to D?",
    hint: "A and B share the same mother.",
    answer: "granddaughter",
    solution: "C is A's mother too, and D is C's father, so D is A's grandfather. A is D's granddaughter."
  },
  {
    category: "Coding",
    title: "Slice",
    question: "In Python, what does the string 'hello'[1:4] return?",
    hint: "Slicing starts at index 1 and stops before index 4.",
    answer: "ell",
    solution: "Indexes 1, 2, 3 are e, l, l, so 'hello'[1:4] is 'ell'."
  },
  {
    category: "Coding",
    title: "Range steps",
    question: "In Python, how many times does the loop 'for i in range(3, 10, 3)' run?",
    hint: "List the values: start at 3, step 3, stop before 10.",
    answer: "3",
    solution: "The values are 3, 6, 9, so the loop body runs 3 times."
  },
  {
    category: "Aptitude",
    title: "Platform crossing",
    question: "A 300 m long train running at 54 km/h crosses a 150 m long platform. How many seconds does it take?",
    hint: "Total distance is train plus platform; convert km/h to m/s.",
    answer: "30",
    solution: "54 km/h = 15 m/s. Distance = 300 + 150 = 450 m. Time = 450 / 15 = 30 s."
  },
  {
    category: "Aptitude",
    title: "Profit percentage",
    question: "A shopkeeper buys an item for Rs 400 and sells it for Rs 500. What is the profit percentage?",
    hint: "Profit divided by the cost price, times 100.",
    answer: "25",
    solution: "Profit = 500 - 400 = 100. 100 / 400 = 0.25, so the profit is 25%."
  }
];

