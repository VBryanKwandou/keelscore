# Scientific basis

Each indicator is motivated by published research. The **thresholds are the author's own published rules**, not values from these papers. The papers explain why an indicator is worth looking at; the backtest ([04-backtest.md](04-backtest.md)) is the check on the thresholds, and it currently does not support them (see that page).

Citations verified on 2026-12-08 against Crossref metadata (api.crossref.org), the arXiv abstract page, the USENIX paper page, and the Solana Program Library documentation.

## D1a Liquidity depth

Amihud, Y. (2002). Illiquidity and stock returns: cross-section and time-series effects. *Journal of Financial Markets*, 5(1), 31-56. https://doi.org/10.1016/S1386-4181(01)00024-6

Shows that less liquid assets carry different expected returns and higher risk. Keelscore uses pool reserves on Solana DEXs as a direct measure of how much can be traded without moving the price.

## D1b Turnover and wash trading

Cong, L. W., Li, X., Tang, K., & Yang, Y. (2023). Crypto Wash Trading. *Management Science*, 69(11), 6427-6454. https://doi.org/10.1287/mnsc.2021.02709

Documents large-scale fake volume on unregulated crypto exchanges. Very high volume relative to market cap is therefore treated as a warning, and near-zero turnover as a sign of a dead market.

## D1c Investor attention and D3a Momentum

Liu, Y., & Tsyvinski, A. (2021). Risks and Returns of Cryptocurrency. *The Review of Financial Studies*, 34(6), 2689-2727. https://doi.org/10.1093/rfs/hhaa113

Liu, Y., Tsyvinski, A., & Wu, X. (2022). Common Risk Factors in Cryptocurrency. *The Journal of Finance*, 77(2), 1133-1177. https://doi.org/10.1111/jofi.13119

These papers find that cryptocurrency returns are linked to time-series momentum and investor attention, and that market, size and momentum factors explain a large part of the cross-section. D1c uses CoinGecko watchlist counts as an attention measure; D3a uses 30-day return relative to SOL as a momentum measure.

## D2a / D2b Mint and freeze authority

Solana Program Library, Token Program documentation. https://spl.solana.com/token

A mint with a mint authority can have new supply created at any time; a mint with a freeze authority lets that key freeze token accounts. Both are read from Solana RPC (`getAccountInfo`, jsonParsed) and a set authority is a knockout.

Cernera, F., La Morgia, M., Mei, A., & Sassi, F. (2023). Token Spammers, Rug Pulls, and Sniper Bots: An Analysis of the Ecosystem of Tokens in Ethereum and in the Binance Smart Chain (BNB). In *32nd USENIX Security Symposium (USENIX Security 23)*, pp. 3349-3366. ISBN 978-1-939133-37-3. https://www.usenix.org/conference/usenixsecurity23/presentation/cernera

Measures how common short-lived tokens and rug pulls are, and how creators keep control over liquidity and supply. The study covers Ethereum and BNB Smart Chain, not Solana; it is used here for the general pattern.

## D2c Holder concentration and D3c Age

Cernera et al. (2023), above.

Xia, P., Wang, H., Gao, B., Su, W., Yu, Z., Luo, X., Zhang, C., Xiao, X., & Xu, G. (2021). Trade or Trick? Detecting and Characterizing Scam Tokens on Uniswap Decentralized Exchange. *Proceedings of the ACM on Measurement and Analysis of Computing Systems (POMACS)*, 5(3), 1-26. https://doi.org/10.1145/3491051

Both papers find that scam tokens tend to be young and to have supply concentrated in few addresses. D2c scores top-10 holder share; D3c scores days of price history.

## D2d GeckoTerminal trust score

The `gt_score` is CoinGecko/GeckoTerminal's own composite score. No peer-reviewed paper is cited for it; it is used as a data-provider signal only.

## D3b Dilution (market cap / FDV)

Loughran, T., & Ritter, J. R. (1995). The New Issues Puzzle. *The Journal of Finance*, 50(1), 23-51. https://doi.org/10.1111/j.1540-6261.1995.tb05166.x

Finds that firms issuing new equity underperform afterwards. This is an **analogy**: token unlocks that raise circulating supply are treated like new issuance. The paper studies stocks, not tokens.

## Method: scoring

Fishburn, P. C. (1967). Letter to the Editor: Additive Utilities with Incomplete Product Sets: Application to Priorities and Assignments. *Operations Research*, 15(3), 537-542. https://doi.org/10.1287/opre.15.3.537

Hwang, C.-L., & Yoon, K. (1981). *Multiple Attribute Decision Making: Methods and Applications*. Lecture Notes in Economics and Mathematical Systems, vol. 186. Springer, Berlin, Heidelberg. https://doi.org/10.1007/978-3-642-48318-9

Simple Additive Weighting (SAW): the score is a weighted sum of normalized attribute scores. Keelscore uses equal weights.

## Method: agents

Yao, S., Zhao, J., Yu, D., Du, N., Shafran, I., Narasimhan, K., & Cao, Y. (2023). ReAct: Synergizing Reasoning and Acting in Language Models. *International Conference on Learning Representations (ICLR 2023)*. arXiv:2210.03629. https://arxiv.org/abs/2210.03629

Each agent interleaves reasoning steps with tool calls and reads the tool results before the next step.

## Citation check notes

Every citation was checked against its publisher record. Details completed during that check:

- Cernera et al. (2023): the full title continues "An Analysis of the Ecosystem of Tokens in Ethereum and in the Binance Smart Chain (BNB)"; pages 3349-3366 added. The paper does not study Solana, which is now stated above.
- Liu & Tsyvinski: published online by RFS on 2020-09-26; the issue is 34(6), 2021, as cited.
- Xia et al. (2021): the full paper is in POMACS 5(3); a two-page abstract also appeared at SIGMETRICS 2022 (https://doi.org/10.1145/3489048.3522636). The POMACS version is cited.
- Fishburn (1967): journal, volume, pages and DOI added (the first draft gave only author and year).
- ReAct: ICLR 2023 publication confirmed from the arXiv entry ("v3 is the ICLR camera ready version"); the OpenReview page could not be fetched by script.
