import json

from django.core.exceptions import RequestDataTooBig
from django.http import HttpResponse, JsonResponse
from django.shortcuts import render
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET, require_POST

from .copy import COPY
from .predict import LIMIT, analyze


@require_GET
@never_cache
def home(request):
    lang = "en" if request.GET.get("lang") == "en" else "bn"
    return render(request, "index.html", {"t": COPY[lang], "lang": lang})


@require_POST
@never_cache
def analyze_text(request):
    try:
        payload = json.loads(request.body)
    except (ValueError, RequestDataTooBig):
        payload = None
    if isinstance(payload, dict):
        mode, text = payload.get("mode"), payload.get("text")
        if mode in ("job", "message") and isinstance(text, str) and 0 < len(text) <= LIMIT and text.strip():
            return JsonResponse(analyze(mode, text))
    return JsonResponse({"error": "Choose a mode and enter up to 20,000 characters."}, status=400)


@require_GET
def health(request):
    return HttpResponse("ok", content_type="text/plain")
