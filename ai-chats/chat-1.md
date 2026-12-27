# FileSure take-home task brief

---

## 👤 Human

---

## 🤖 Claude

I'll open your file and check what it's asking for.

<details>
<summary>💭 Thinking</summary>



</details>

<details>
<summary>💭 Thinking</summary>



</details>

This is FileSure's take-home task: **a web page that turns a made-up company's filings into a story a business owner can understand in a minute.** It's due **Tuesday, 29 December, 11:59 pm IST**, and they estimate about 3 hours of work.

**What the page must do**
- Show what happened to the company year by year, and how revenue and profit changed.
- Find the problems hidden in the data and say how you handled them.
- Be clear and good-looking on both phone and laptop.
- Cope with empty, wrong or very long input.

**What you send**
- A live link that opens without signing in.
- A public GitHub repository.
- **All your AI chats, unedited**, saved as `.md` files in an `ai-chats` folder. This chat counts, and so does any other chat you've used for this task. Without the chats and video, they won't review the project.
- A video of about 5 minutes (10 at most) with your camera on, **not read from a script**.

**How I suggest we do it**
1. You share the data, and we find the problems in it together.
2. We decide what story the page should tell.
3. We build it with plain HTML, CSS and JavaScript, which is easier for you to explain and change in the live round than React.
4. We put it on GitHub Pages and test it on your phone.
5. You practise explaining it in your own words.

**Your first step:** on the project page, click **"Download the filings (JSON)"**, then attach that file here. While you're at it, install a chat-export browser extension so you can save this chat as Markdown at the end.

---

## 👤 Human

---

## 🤖 Claude

<details>
<summary>💭 Thinking</summary>



</details>

I went through all the records and found these problems. The last column is my suggestion for handling each one.

| # | Problem | Suggested handling |
|---|---|---|
| 1 | FY 2018-19 accounts appear **twice** (ID S1081), with two date formats | Count it once |
| 2 | Amounts are in **rupees, lakhs and crores** | Convert everything to one unit |
| 3 | FY 2023-24 says revenue is 8.91 **lakhs**, but it's almost certainly **crores** | Correct it, and mark it as our correction |
| 4 | FY 2020-21 accounts are **missing** | Show a visible gap, with no guessed figure |
| 5 | FY 2021-22 was filed twice, the second marked **Revised** | Use the revised figures and mention the original |
| 6 | Loan shows as **repaid** (June 2019) **before it was registered** (January 2020) | Say the date looks wrong, and don't call the loan either open or closed with certainty |

Two smaller gaps: there's no FY 2025-26 account yet, and annual returns appear for only three years. I'd mention these as "not in this data" rather than claim the company failed to file.

**The story in brief** (₹ crore)

| Year | Revenue | Profit or loss | What else happened |
|---|---|---|---|
| 2016-17 | 0.18 | −0.03 | Company starts |
| 2017-18 | 0.96 | 0.04 | First profit |
| 2018-19 | 2.15 | 0.18 | Raises ₹45 lakh by issuing shares |
| 2019-20 | 1.98 | −0.23 | Loss; ₹1.2 crore loan registered |
| 2020-21 | missing | missing | One director leaves, another joins |
| 2021-22 | 4.13 | 0.30 | Profitable again |
| 2022-23 | 6.38 | 0.54 | Shareholders now 5 (were 2 in 2017-18) |
| 2023-24 | 8.91 | 0.77 | Growth continues |
| 2024-25 | 11.25 | 1.02 | Profit crosses ₹1 crore |

A possible headline: **"From ₹18 lakh to ₹11 crore in revenue in eight years, with one bad year on the way."**

**Check one thing yourself**, because it's a good example for your video. In the JSON, compare 2022-23, 2023-24 and 2024-25, and see why "8.91 lakhs" can't be right.

Do you agree with these six handlings and that headline, or would you change something? Once you decide, I'll build the first version of the page.

---

## 👤 Human

yes

---

## 🤖 Claude

<details>
<summary>💭 Thinking</summary>



</details>

I'll build the first version of the page now.

<details>
<summary>💭 Thinking</summary>



</details>

<details>
<summary>💭 Thinking</summary>



</details>

I've built the first version as a single file, **`index.html`**. It finds all six problems in your data. I checked the text it produces, but I haven't seen it on a real screen, so that's your job now.

**1. Test it on your laptop**
- Download `index.html` into a new folder, for example `filesure-story`.
- Double-click it to open it in your browser.
- Click **Open a filings file** and try your `filings.json`. Then try a wrong file, such as any photo or a text file, to see the error message.

**2. Put it on GitHub**
- On github.com, click **+** (top right) → **New repository**.
- Name it `filesure-company-story`, choose **Public**, and click **Create repository**.
- Click **uploading an existing file**, drag in `index.html`, and click **Commit changes**.

**3. Make it live**
- In that repository, go to **Settings** → **Pages**.
- Under **Branch**, choose **main** and click **Save**.
- Wait a minute or two, then refresh. Your link will appear at the top.

Open the link on your phone and in a private (incognito) window, then **send me screenshots** of anything that looks crowded or ugly. They judge design heavily, so expect to improve it after this first look. Also tell me what *you* would change, because that's a real example of steering the AI for your video.

**For your video, understand these two choices**
- **The page finds problems by rules.** It isn't a hand-typed story, so it also works on another file.
- **The unit fix is a judgement.** If revenue is over 20 times lower than the year before, and reading it as crores fits, the page corrects it and tells the reader.

After the design is right, we'll add your `ai-chats` folder and a short README.

---

## 👤 Human

what is the main problem it this project

---

## 🤖 Claude

**The main problem the project solves:** a list of company filings is hard to read. Your page has to turn it into a story a business owner understands in a minute, **without misleading them with bad data.**

**The most serious data problem** is in **2023-24**. Revenue was filed as ₹8.91 **lakh**, but it was almost certainly ₹8.91 **crore**, which is 100 times more. Shown as filed, the company would seem to collapse from ₹6.38 crore to almost nothing, then jump to ₹11.25 crore the next year. A reader would get the story completely wrong.

We correct it and say so on the page, because it's our judgement and not a confirmed fact.

**If they ask you in the interview, you could put it like this, in your own words:**
- The data is messy, and a reader can't tell what's true.
- So the page cleans it, shows the story, and is open about every change it made.

---

## 👤 Human

if the messy data is correctly arranged but what if i get the error in some other misleadings

---

## 🤖 Claude

<details>
<summary>💭 Thinking</summary>



</details>

Then the page could **show wrong figures without warning**. It only catches the kinds of mistakes we wrote rules for. For example, it would currently miss:

- A wrong unit that makes a figure **100 times too big**, or one in the **first year**.
- **Profit larger than revenue**, or negative revenue.
- A director **leaving who was never listed** as joining.
- A typing mistake such as ₹4.1 instead of ₹41, which looks possible.

No page can catch everything, because some wrong numbers look completely normal. The honest approach is to:

1. **Fix** only when the evidence is strong, and say that we fixed it.
2. **Warn** without changing anything when something just looks odd, such as a very big jump in revenue.
3. **Tell the reader** that these are automatic checks, and to confirm important figures with the original documents.

If they ask in the interview, you could say: *"My checks cover certain problems. They don't prove the rest of the data is correct."*

Shall I add warnings for the cases above and that short note to the page? I'd give you the complete `index.html` to replace.

---

