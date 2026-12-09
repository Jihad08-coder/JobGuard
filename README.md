# JobGuard BD

Django-ভিত্তিক চাকরির বিজ্ঞপ্তি ও মেসেজ যাচাইয়ের অ্যাপ। প্রথমবার খুললে বাংলা ইন্টারফেস আসবে। হেডারের English বাটন থেকে ভাষা বদলানো যায়।

## Windows-এ চালানো

প্রজেক্ট ফোল্ডারে Python 3.13 দিয়ে নিচের কমান্ডগুলো চালান।

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py runserver
```

ব্রাউজারে [JobGuard BD](http://127.0.0.1:8000) খুলুন।

## Render-এ ডিপ্লয়

1. প্রজেক্টটি নিজের GitHub বা GitLab রিপোজিটরিতে পুশ করুন। রিপোজিটরির মূল ফোল্ডারে `render.yaml`, `jobguard_trained_model.zip` এবং `message_model.joblib` রাখুন।
2. Render Dashboard থেকে **New → Blueprint** বেছে নিয়ে রিপোজিটরি সংযুক্ত করুন।
3. সার্ভিসের সেটিংস দেখে Blueprint তৈরি করুন। Build চলাকালে Render প্রয়োজনীয় প্যাকেজ ইনস্টল করবে এবং স্ট্যাটিক ফাইল সংগ্রহ করবে।
4. ডিপ্লয় শেষ হলে Render-এর দেওয়া সার্ভিস URL খুলুন। দুই ধরনের নমুনা দিয়ে যাচাই করে দেখুন।

Blueprint-এ একটি Free web service, Gunicorn worker, health check এবং স্বয়ংক্রিয় secret key রাখা হয়েছে। এই অ্যাপে ডেটাবেস লাগে না। কাস্টম ডোমেইন যুক্ত করলে Render-এর `EXTRA_HOSTS` এনভায়রনমেন্ট ভ্যারিয়েবলে সেই হোস্টনেম দিন। একাধিক হোস্টনেম কমা দিয়ে লেখা যায়।

[Render-এর Django ডিপ্লয় নির্দেশিকা](https://render.com/docs/deploy-django)

## মডেল

চাকরির বিজ্ঞপ্তির জন্য মূল ZIP-এর Linear SVM এবং মেসেজের জন্য পূর্ববর্তী অ্যাপের একই প্রিপ্রসেসিং ও ট্রেনিং স্প্লিট দিয়ে সংরক্ষিত TF-IDF/Linear SVM ব্যবহৃত হয়। মডেল দুটো প্রয়োজন অনুযায়ী একবার করে লোড হয়। বেতন ও আবেদনের শেষ সময় বিজ্ঞপ্তির লেখা থেকে নেওয়া হয়। মডেলের ফলাফল পড়ার সময় উৎসটিও যাচাই করুন।
