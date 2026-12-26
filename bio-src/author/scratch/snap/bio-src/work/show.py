import json,sys
for r in json.load(open(f'/home/claude/bio-src/rows_board/bio_pyq_{sys.argv[1]}_rows.json')):
    if not sys.argv[2:] or r['qNo'] in sys.argv[2:]:
        print(r['qNo'],r['marks'],'|',r['questionText'].replace('\n',' / '), '|',r.get('options') or '')
