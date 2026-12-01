import re,glob,json,subprocess
fs=[f for f in glob.glob('/tmp/strategy-game/src/**/*.js',recursive=True) if not re.search(r'/ar4\.js|/ar22\.js|lane4/|/art4|_data|unl22|/audit|/tests|lead26|symart|/art\.js',f)]
c={}
for f in fs:
    t=open(f,errors='ignore').read()
    # html button-ish: class containing btn/row clk/tip then text
    for m in re.finditer(r'<(?:div|span|button|b|p)[^>]*class="[^"]*(?:btn|clk|tab|pill|chip)[^"]*"[^>]*>([^<>{}$]{3,60})<',t): c[m.group(1).strip()]=f
    for m in re.finditer(r"\)'>([A-Z][^<>'{}$]{2,50})<",t): c[m.group(1).strip()]=f
    for m in re.finditer(r"""(?:btn|\?|:)\s*\[\s*['"]([A-Z][^'"]{2,40})['"]\s*,\s*['"`]""",t): c[m.group(1).strip()]=f
    for m in re.finditer(r"""\{\s*(?:t|label|n|name|txt|text|b)\s*:\s*['"]([A-Z][A-Za-z ,'.!?-]{2,60})['"]""",t): c[m.group(1).strip()]=f
json.dump(c,open('/tmp/btn55.json','w'),ensure_ascii=False);print(len(c))
