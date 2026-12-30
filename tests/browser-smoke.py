from playwright.sync_api import sync_playwright, expect
import json
from urllib.parse import urlparse

user = dict(id=1,name="Test Owner",email="owner@example.invalid")
business = dict(id=20,name="Sample Shop",active=True)
expense = dict(id=13,businessId=20,expenseDate="2026-12-30",name="Shop rent",
 categoryId=1,categoryName="Rent",categoryType="OPERATING_EXPENSE",sourceType="MANUAL",
 amountPaise=10000,paidPaise=0,outstandingPaise=10000,paymentStatus="UNPAID",
 status="ACTIVE",version=3,payments=[],notes="",dueDate=None)
writes=[]
auth=True
def handle(route):
    global auth
    p=urlparse(route.request.url).path.removeprefix("/api/v1")
    m=route.request.method
    status=200
    if p == "/users/me":
        if auth: data=user
        else: status=401; data=None
    elif p == "/auth/csrf": data=dict(headerName="X-CSRF-TOKEN",token="synthetic-token")
    elif p=="/businesses": data=[business]
    elif p.endswith("/expenses/categories"): data=[dict(id=1,name="Rent",active=True,categoryType="OPERATING_EXPENSE")]
    elif p.endswith("/expenses/summary"): data=dict(totalPaise=10000,operatingPaise=10000,purchasePaise=0,outstandingPaise=10000)
    elif p.endswith("/expenses/13") and m=="PUT":
        writes.append(route.request.post_data_json)
        if len(writes)==1: status=503; data=None
        else: data={**expense,"name":"Updated rent","version":4}
    elif p.endswith("/expenses/13"): data=expense
    elif p.endswith("/expenses"): data=dict(content=[expense],totalElements=1,totalPages=1,page=0,size=20)
    else: data=[]
    route.fulfill(status=status, content_type="application/json", body=json.dumps(dict(success=status==200,message="Success" if status==200 else "Temporary error",data=data)), headers={"X-Session-Timeout":"900"})

with sync_playwright() as pw:
    br=pw.chromium.launch(headless=True,args=["--no-sandbox"])
    ctx=br.new_context(viewport={"width":1280,"height":850})
    ctx.route("**/api/v1/**",handle)
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.goto("http://127.0.0.1:4180/expenses")
    page.get_by_role("button",name="View",exact=True).first.click(timeout=20000)
    page.get_by_role("button",name="Edit",exact=True).click()
    page.get_by_label("Expense name").fill("Updated rent")
    page.get_by_role("button",name="Save",exact=True).click()
    expect(page.get_by_role("button",name="Retry pending save")).to_be_visible(timeout=20000)
    page.reload()
    expect(page.get_by_role("button",name="Retry pending save")).to_be_visible(timeout=20000)
    page.get_by_role("button",name="Retry pending save").click()
    expect(page.get_by_role("button",name="Retry pending save")).to_have_count(0,timeout=20000)
    assert len(writes)==2 and writes[0]==writes[1] and writes[0]["expectedVersion"]==3
    print("PASS: expense edit preserves expectedVersion and identical requestId/payload across 503 + reload")
    tab=ctx.new_page()
    tab.goto("http://127.0.0.1:4180/about")
    auth=False
    tab.evaluate("localStorage.setItem('dukankhata.auth.revision', crypto.randomUUID())")
    expect(page).to_have_url(__import__('re').compile(r"/sign-in"),timeout=20000)
    print("PASS: authentication change in another tab rechecks backend and removes private workspace")
    for lang in ["en","hi","mr"]:
        tab.evaluate("(lang) => localStorage.setItem('dukankhata.language',lang)",lang)
        for width in [320,1280]:
            tab.set_viewport_size({"width":width,"height":800})
            for route in ["privacy-policy","terms","cookie-policy","disclaimer"]:
                tab.goto("http://127.0.0.1:4180/"+route)
                expect(tab.locator("h1")).to_be_visible()
                assert tab.evaluate("document.documentElement.lang")==lang
                assert tab.evaluate("document.documentElement.scrollWidth <= innerWidth"), (lang,width,route)
    print("PASS: all 4 policy routes EN/HI/MR at 320px and 1280px (24 checks)")
    assert not errors,errors
    br.close()
