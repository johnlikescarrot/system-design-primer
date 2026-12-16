# Source coverage and limits

Input: `ae9bbd7b02d90b9866215de185217d33f39ab733`. All **139** checked-in files are hashed in `content/source-inventory.json`. The audit decodes **59 images, 17 Graffle documents, 30 notebook cells, and 56 Anki notes**. Images were visually reviewed using local audit contact sheets. Translations were reviewed as parallel editions, not treated as extra English lessons.

**Boundary:** All files at the pinned commit; external linked pages, Git history, issues, and pull requests are not included. This is not a claim to have watched or read every external linked resource. Supporting metadata, contact links, contribution instructions, and translated duplicates are inventoried rather than recited.

## Important corrections and qualifications

- CAP is a partition-time consistency/availability trade-off, not a universal pick-two menu.
- Isolation level, quorum protocol, and session guarantees must be specified.
- NoSQL is not a synonym for eventual consistency or absence of transactions.
- TCP can fail; UDP is not a drop-in replacement for ordinary HTTP crawling.
- Crawler count==1 is not deduplication; emit each distinct URL once.
- GraphQL is an API language, not a graph database or shortest-path algorithm.
- A password hash cannot recover third-party bank login credentials.
- Base62 is encoding; truncated MD5 is not a secure ID strategy or collision proof.
- Parse numeric MapReduce values; publish descending stable rankings.
- Five billion social adjacency entries are not necessarily five billion undirected friendships.
- Educational OO snippets are incomplete and contain inconsistencies; tested references are separate.
- Historic hardware numbers and database limits are not current production benchmarks.

## File-level traceability

| Source file | Course chapter(s) | Treatment |
|---|---|---|
| `.gitattributes` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `.github/PULL_REQUEST_TEMPLATE.md` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `.gitignore` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `CONTRIBUTING.md` | 01, 33 | Text read and inventoried; instructional or supporting role mapped |
| `LICENSE.txt` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `README-ja.md` | 01, 33 | Translation audited as parallel/supporting material; not separate English narration |
| `README-zh-Hans.md` | 01, 33 | Translation audited as parallel/supporting material; not separate English narration |
| `README-zh-TW.md` | 01, 33 | Translation audited as parallel/supporting material; not separate English narration |
| `README.md` | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33 | Text read and inventoried; instructional or supporting role mapped |
| `TRANSLATIONS.md` | 01, 33 | Text read and inventoried; instructional or supporting role mapped |
| `epub-metadata.yaml` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `generate-epub.sh` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `images/0vBc0hN.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/4edXG0T.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/4j99mhe.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/54GYsSx.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/5KeocQs.jpg` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `images/C9ioGtn.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/IOyLj4i.jpg` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `images/JdAsdvG.jpg` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `images/MzExP06.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/ONjORqk.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/OfVllex.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/Q6z24La.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/TcUo2fw.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/U3qV33e.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/V5q57vU.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/Xkm5CXz.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/b4YtAEN.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/bWxPtQA.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/bgLMI2u.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/cdCv5g7.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/fNcl65g.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/h81n9iK.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/h9TAuGI.jpg` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `images/iF4Mkb5.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/jj3A5N8.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/jrUBAF7.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/krAHLGg.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/kxtjqgE.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/n16iOGk.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/n41Azff.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/rgSrvjG.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/wU8x5Id.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/wXGqG5f.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/yB5SYwm.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `images/yzDrJtA.jpg` | 01 | Text read and inventoried; instructional or supporting role mapped |
| `images/zdCAkB3.png` | 01 | Image decoded and visually reviewed; original diagrams redrawn |
| `resources/flash_cards/OO Design.apkg` | 33 | Anki SQLite notes decoded; review resource |
| `resources/flash_cards/System Design Exercises.apkg` | 33 | Anki SQLite notes decoded; review resource |
| `resources/flash_cards/System Design.apkg` | 33 | Anki SQLite notes decoded; review resource |
| `resources/study_guide.graffle` | 01, 33 | Structured diagram labels decoded; supporting source |
| `resources/study_guide.png` | 01, 33 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/object_oriented_design/call_center/__init__.py` | 31 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/call_center/call_center.ipynb` | 31 | All notebook cells decoded; assumptions and incomplete skeletons reviewed |
| `solutions/object_oriented_design/call_center/call_center.py` | 31 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/deck_of_cards/__init__.py` | 31 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/deck_of_cards/deck_of_cards.ipynb` | 31 | All notebook cells decoded; assumptions and incomplete skeletons reviewed |
| `solutions/object_oriented_design/deck_of_cards/deck_of_cards.py` | 31 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/hash_table/__init__.py` | 30 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/hash_table/hash_map.ipynb` | 30 | All notebook cells decoded; assumptions and incomplete skeletons reviewed |
| `solutions/object_oriented_design/hash_table/hash_map.py` | 30 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/lru_cache/__init__.py` | 30 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/lru_cache/lru_cache.ipynb` | 30 | All notebook cells decoded; assumptions and incomplete skeletons reviewed |
| `solutions/object_oriented_design/lru_cache/lru_cache.py` | 30 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/online_chat/__init__.py` | 31 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/online_chat/online_chat.ipynb` | 31 | All notebook cells decoded; assumptions and incomplete skeletons reviewed |
| `solutions/object_oriented_design/online_chat/online_chat.py` | 31 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/parking_lot/__init__.py` | 31 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/object_oriented_design/parking_lot/parking_lot.ipynb` | 31 | All notebook cells decoded; assumptions and incomplete skeletons reviewed |
| `solutions/object_oriented_design/parking_lot/parking_lot.py` | 31 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/mint/README-zh-Hans.md` | 19 | Translation audited as parallel/supporting material; not separate English narration |
| `solutions/system_design/mint/README.md` | 19 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/mint/__init__.py` | 19 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/mint/mint.graffle` | 19 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/mint/mint.png` | 19 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/mint/mint_basic.graffle` | 19 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/mint/mint_basic.png` | 19 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/mint/mint_mapreduce.py` | 19 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/mint/mint_snippets.py` | 19 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/pastebin/README-zh-Hans.md` | 16 | Translation audited as parallel/supporting material; not separate English narration |
| `solutions/system_design/pastebin/README.md` | 16 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/pastebin/__init__.py` | 16 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/pastebin/pastebin.graffle` | 16 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/pastebin/pastebin.png` | 16 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/pastebin/pastebin.py` | 16 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/pastebin/pastebin_basic.graffle` | 16 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/pastebin/pastebin_basic.png` | 16 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/query_cache/README-zh-Hans.md` | 21 | Translation audited as parallel/supporting material; not separate English narration |
| `solutions/system_design/query_cache/README.md` | 21 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/query_cache/__init__.py` | 21 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/query_cache/query_cache.graffle` | 21 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/query_cache/query_cache.png` | 21 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/query_cache/query_cache_basic.graffle` | 21 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/query_cache/query_cache_basic.png` | 21 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/query_cache/query_cache_snippets.py` | 21 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/sales_rank/README-zh-Hans.md` | 22 | Translation audited as parallel/supporting material; not separate English narration |
| `solutions/system_design/sales_rank/README.md` | 22 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/sales_rank/__init__.py` | 22 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/sales_rank/sales_rank.graffle` | 22 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/sales_rank/sales_rank.png` | 22 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/sales_rank/sales_rank_basic.graffle` | 22 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/sales_rank/sales_rank_basic.png` | 22 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/sales_rank/sales_rank_mapreduce.py` | 22 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/scaling_aws/README-zh-Hans.md` | 23 | Translation audited as parallel/supporting material; not separate English narration |
| `solutions/system_design/scaling_aws/README.md` | 23 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/scaling_aws/scaling_aws.graffle` | 23 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/scaling_aws/scaling_aws.png` | 23 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/scaling_aws/scaling_aws_1.png` | 23 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/scaling_aws/scaling_aws_2.png` | 23 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/scaling_aws/scaling_aws_3.png` | 23 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/scaling_aws/scaling_aws_4.png` | 23 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/scaling_aws/scaling_aws_5.png` | 23 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/scaling_aws/scaling_aws_6.png` | 23 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/scaling_aws/scaling_aws_7.png` | 23 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/social_graph/README-zh-Hans.md` | 20 | Translation audited as parallel/supporting material; not separate English narration |
| `solutions/system_design/social_graph/README.md` | 20 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/social_graph/__init__.py` | 20 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/social_graph/social_graph.graffle` | 20 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/social_graph/social_graph.png` | 20 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/social_graph/social_graph_basic.graffle` | 20 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/social_graph/social_graph_basic.png` | 20 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/social_graph/social_graph_snippets.py` | 20 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/template/template.graffle` | 23 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/twitter/README-zh-Hans.md` | 17 | Translation audited as parallel/supporting material; not separate English narration |
| `solutions/system_design/twitter/README.md` | 17 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/twitter/twitter.graffle` | 17 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/twitter/twitter.png` | 17 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/twitter/twitter_basic.graffle` | 17 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/twitter/twitter_basic.png` | 17 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/web_crawler/README-zh-Hans.md` | 18 | Translation audited as parallel/supporting material; not separate English narration |
| `solutions/system_design/web_crawler/README.md` | 18 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/web_crawler/__init__.py` | 18 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/web_crawler/web_crawler.graffle` | 18 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/web_crawler/web_crawler.png` | 18 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/web_crawler/web_crawler_basic.graffle` | 18 | Structured diagram labels decoded; supporting source |
| `solutions/system_design/web_crawler/web_crawler_basic.png` | 18 | Image decoded and visually reviewed; original diagrams redrawn |
| `solutions/system_design/web_crawler/web_crawler_mapreduce.py` | 18 | Text read and inventoried; instructional or supporting role mapped |
| `solutions/system_design/web_crawler/web_crawler_snippets.py` | 18 | Text read and inventoried; instructional or supporting role mapped |

The exact per-lesson references are in `output/course.json` and the transcript. Extensions are explicitly marked in the video; historical case studies are augmented with corrections and production discussion.
