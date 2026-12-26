# A company's story

Turns a company's filings (made-up data) into a simple story.

Live page: https://yugendhard.github.io/company-story/

## What it shows
- Revenue and profit for each year
- A year-by-year timeline
- Problems found in the data and how they are handled

## Data problems handled
- Repeated filing: counted once
- Mixed units (rupees, lakhs, crores): converted
- Likely wrong unit in 2023-24: corrected and marked
- Revised accounts for 2021-22: latest used, change shown
- Loan repaid before it was registered: flagged
- Missing accounts and annual returns: shown as missing, not zero

## Built with
HTML, CSS and JavaScript, with help from AI (Claude). The AI chats are in the `ai-chats` folder.
