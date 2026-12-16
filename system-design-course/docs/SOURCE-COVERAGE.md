# Source coverage and limits

Input: `ae9bbd7b02d90b9866215de185217d33f39ab733`. All **139** checked-in files are hashed in `content/source-inventory.json`. The audit decodes **59 images, 17 Graffle documents, 30 notebook cells, and 56 Anki notes**. Images were visually reviewed using local audit contact sheets. **Semantic review: complete; 0 source files remain in progress.** See `content/source-review.json`. Concrete findings are documented in [the reading notes](SOURCE-REVIEW-NOTES.md). Translations are parallel editions, not extra English lessons or an independently certified translation audit.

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

| Source file | Course chapter(s) | Review | Treatment |
|---|---|---|---|
| `.gitattributes` | — | reviewed | Supporting metadata read/inventoried; not separately narrated |
| `.github/PULL_REQUEST_TEMPLATE.md` | — | reviewed | Supporting metadata read/inventoried; not separately narrated |
| `.gitignore` | — | reviewed | Supporting metadata read/inventoried; not separately narrated |
| `CONTRIBUTING.md` | — | reviewed | Supporting metadata read/inventoried; not separately narrated |
| `LICENSE.txt` | — | reviewed | Supporting metadata read/inventoried; not separately narrated |
| `README-ja.md` | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `README-zh-Hans.md` | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `README-zh-TW.md` | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `README.md` | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33 | reviewed | Text read and inventoried; instructional concepts mapped |
| `TRANSLATIONS.md` | — | reviewed | Supporting metadata read/inventoried; not separately narrated |
| `epub-metadata.yaml` | — | reviewed | Supporting metadata read/inventoried; not separately narrated |
| `generate-epub.sh` | — | reviewed | Supporting metadata read/inventoried; not separately narrated |
| `images/0vBc0hN.png` | 11 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/4edXG0T.png` | 16 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/4j99mhe.png` | 21 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/54GYsSx.png` | 12 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/5KeocQs.jpg` | 08 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/C9ioGtn.png` | 06, 09 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/IOyLj4i.jpg` | 07 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/JdAsdvG.jpg` | 08 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/MzExP06.png` | 22 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/ONjORqk.png` | 11 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/OfVllex.png` | 01, 33 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/Q6z24La.png` | 11 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/TcUo2fw.png` | 33 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/U3qV33e.png` | 10 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/V5q57vU.png` | 19 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/Xkm5CXz.png` | 09, 10 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/b4YtAEN.png` | 33 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/bWxPtQA.png` | 18 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/bgLMI2u.png` | 05 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/cdCv5g7.png` | 20 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/fNcl65g.png` | 10 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/h81n9iK.png` | 07 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/h9TAuGI.jpg` | 07 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/iF4Mkb5.png` | 08 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/jj3A5N8.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/jrUBAF7.png` | 17 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/krAHLGg.png` | 06, 09 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/kxtjqgE.png` | 11 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/n16iOGk.png` | 10 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/n41Azff.png` | 07 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/rgSrvjG.png` | 11 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/wU8x5Id.png` | 10 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/wXGqG5f.png` | 10 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/yB5SYwm.png` | 08 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/yzDrJtA.jpg` | 08 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `images/zdCAkB3.png` | 33 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `resources/flash_cards/OO Design.apkg` | 30, 31, 33 | reviewed | Anki SQLite fronts and backs decoded; repeated exercises cross-checked |
| `resources/flash_cards/System Design Exercises.apkg` | 16, 17, 18, 19, 20, 21, 22, 23, 33 | reviewed | Anki SQLite fronts and backs decoded; repeated exercises cross-checked |
| `resources/flash_cards/System Design.apkg` | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 33 | reviewed | Anki SQLite fronts and backs decoded; repeated exercises cross-checked |
| `resources/study_guide.graffle` | 01, 33 | reviewed | Structured diagram labels decoded and read; supporting source |
| `resources/study_guide.png` | 01, 33 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/object_oriented_design/call_center/__init__.py` | 31 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/call_center/call_center.ipynb` | 31 | reviewed | All notebook cells decoded; requirements and differences from paired skeleton reviewed |
| `solutions/object_oriented_design/call_center/call_center.py` | 31 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/deck_of_cards/__init__.py` | 31 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/deck_of_cards/deck_of_cards.ipynb` | 31 | reviewed | All notebook cells decoded; requirements and differences from paired skeleton reviewed |
| `solutions/object_oriented_design/deck_of_cards/deck_of_cards.py` | 31 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/hash_table/__init__.py` | 30 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/hash_table/hash_map.ipynb` | 30 | reviewed | All notebook cells decoded; requirements and differences from paired skeleton reviewed |
| `solutions/object_oriented_design/hash_table/hash_map.py` | 30 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/lru_cache/__init__.py` | 30 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/lru_cache/lru_cache.ipynb` | 30 | reviewed | All notebook cells decoded; requirements and differences from paired skeleton reviewed |
| `solutions/object_oriented_design/lru_cache/lru_cache.py` | 30 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/online_chat/__init__.py` | 31 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/online_chat/online_chat.ipynb` | 31 | reviewed | All notebook cells decoded; requirements and differences from paired skeleton reviewed |
| `solutions/object_oriented_design/online_chat/online_chat.py` | 31 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/parking_lot/__init__.py` | 31 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/object_oriented_design/parking_lot/parking_lot.ipynb` | 31 | reviewed | All notebook cells decoded; requirements and differences from paired skeleton reviewed |
| `solutions/object_oriented_design/parking_lot/parking_lot.py` | 31 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/mint/README-zh-Hans.md` | 19 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `solutions/system_design/mint/README.md` | 19 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/mint/__init__.py` | 19 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/mint/mint.graffle` | 19 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/mint/mint.png` | 19 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/mint/mint_basic.graffle` | 19 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/mint/mint_basic.png` | 19 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/mint/mint_mapreduce.py` | 19 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/mint/mint_snippets.py` | 19 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/pastebin/README-zh-Hans.md` | 16 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `solutions/system_design/pastebin/README.md` | 16 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/pastebin/__init__.py` | 16 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/pastebin/pastebin.graffle` | 16 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/pastebin/pastebin.png` | 16 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/pastebin/pastebin.py` | 16 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/pastebin/pastebin_basic.graffle` | 16 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/pastebin/pastebin_basic.png` | 16 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/query_cache/README-zh-Hans.md` | 21 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `solutions/system_design/query_cache/README.md` | 21 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/query_cache/__init__.py` | 21 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/query_cache/query_cache.graffle` | 21 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/query_cache/query_cache.png` | 21 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/query_cache/query_cache_basic.graffle` | 21 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/query_cache/query_cache_basic.png` | 21 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/query_cache/query_cache_snippets.py` | 21 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/sales_rank/README-zh-Hans.md` | 22 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `solutions/system_design/sales_rank/README.md` | 22 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/sales_rank/__init__.py` | 22 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/sales_rank/sales_rank.graffle` | 22 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/sales_rank/sales_rank.png` | 22 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/sales_rank/sales_rank_basic.graffle` | 22 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/sales_rank/sales_rank_basic.png` | 22 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/sales_rank/sales_rank_mapreduce.py` | 22 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/scaling_aws/README-zh-Hans.md` | 23 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `solutions/system_design/scaling_aws/README.md` | 23 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/scaling_aws/scaling_aws.graffle` | 23 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/scaling_aws/scaling_aws.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/scaling_aws/scaling_aws_1.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/scaling_aws/scaling_aws_2.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/scaling_aws/scaling_aws_3.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/scaling_aws/scaling_aws_4.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/scaling_aws/scaling_aws_5.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/scaling_aws/scaling_aws_6.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/scaling_aws/scaling_aws_7.png` | 23 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/social_graph/README-zh-Hans.md` | 20 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `solutions/system_design/social_graph/README.md` | 20 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/social_graph/__init__.py` | 20 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/social_graph/social_graph.graffle` | 20 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/social_graph/social_graph.png` | 20 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/social_graph/social_graph_basic.graffle` | 20 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/social_graph/social_graph_basic.png` | 20 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/social_graph/social_graph_snippets.py` | 20 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/template/template.graffle` | 23 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/twitter/README-zh-Hans.md` | 17 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `solutions/system_design/twitter/README.md` | 17 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/twitter/twitter.graffle` | 17 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/twitter/twitter.png` | 17 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/twitter/twitter_basic.graffle` | 17 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/twitter/twitter_basic.png` | 17 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/web_crawler/README-zh-Hans.md` | 18 | reviewed | Parallel-edition content review; not separate narration or translation-quality certification |
| `solutions/system_design/web_crawler/README.md` | 18 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/web_crawler/__init__.py` | 18 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/web_crawler/web_crawler.graffle` | 18 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/web_crawler/web_crawler.png` | 18 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/web_crawler/web_crawler_basic.graffle` | 18 | reviewed | Structured diagram labels decoded and read; supporting source |
| `solutions/system_design/web_crawler/web_crawler_basic.png` | 18 | reviewed | Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction |
| `solutions/system_design/web_crawler/web_crawler_mapreduce.py` | 18 | reviewed | Text read and inventoried; instructional concepts mapped |
| `solutions/system_design/web_crawler/web_crawler_snippets.py` | 18 | reviewed | Text read and inventoried; instructional concepts mapped |

The exact per-lesson references are in `output/course.json` and the transcript. Extensions are explicitly marked in the video; historical case studies are augmented with corrections and production discussion.
