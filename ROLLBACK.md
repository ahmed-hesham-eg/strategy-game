# الرجوع لنسخة شغالة (بالبلدي)

## 5 سطور تفهم بيهم
1. الـ **branch** زي نسخة شغل منفصلة. `main` هي اللي شغالة على اللينك، و `autonomous-build` هي اللي بنجرب فيها.
2. الـ **tag** زي صورة محفوظة للنسخة في لحظة معينة، اسمها بيبدأ بـ `stable-`.
3. قبل أي تحديث على اللينك بنعمل tag اسمه `stable-before-phaseN`، وبعده `stable-phaseN`.
4. الرجوع معناه إن `main` ترجع تبقى زي الـ tag، وبعدها اللينك بيرجع للنسخة القديمة.
5. مفيش حاجة بتتمسح: كل النسخ القديمة فاضلة محفوظة.

## الأوامر (انسخها زي ما هي)
شوف النسخ المتاحة:
```
git clone https://github.com/ahmed-hesham-eg/strategy-game.git
cd strategy-game
git tag -l "stable-*"
```
ارجع لنسخة (غيّر الاسم، مثلا stable-phase2):
```
git checkout main
git revert --no-edit stable-phase2..HEAD
git push origin main
```
(الأمر ده بيضيف تعديل جديد يلغي اللي بعد النسخة، من غير ما يمسح تاريخ.)

لو اللعبة اتكسرت خالص والـ tests فاشلة، استبدل الملفات بس:
```
git checkout stable-phase2 -- index.html sw.js assets
git commit -m "restore stable-phase2" && git push origin main
```
بعدها زوّد رقم VERSION في ملف sw.js عشان التليفون يشوف التحديث.

## تطلب من مساعد AI يرجّع
ابعتله: "ارجّع لعبة strategy-game على GitHub للـ tag اللي اسمه stable-phaseN بدون force-push ولا مسح تاريخ، وزوّد VERSION في sw.js".
