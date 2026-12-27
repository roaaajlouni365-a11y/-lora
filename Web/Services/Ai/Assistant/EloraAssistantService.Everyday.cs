using System.Text.RegularExpressions;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Ai.Assistant;

/// <summary>Everyday messages a shop assistant hears all day: thanks, goodbye, "who are you?", how to pay, where and when it is
/// delivered, coupons, the cheapest gift. Every answer is written here from what the site really does (checkout, cart and
/// settings pages), so it is quick and never a guess.</summary>
public sealed partial class EloraAssistantService
{
    static readonly string[] Extras = ["كثير", "كتير", "جدا", "الك", "الكم", "لك", "لكم", "يا", "والله", "عنجد", "انت", "انتي", "انتو", "اليوم", "هلا", "هسا", "طيب", "كل", "شي", "اشي", "الف", "عليك", "عليكم", "العافيه", "و", "ورحمه", "الله", "وبركاته", "حبيبي", "حبيبتي",
        "very", "much", "so", "you", "a", "lot", "for", "your", "the", "help", "there", "and", "today", "now", "again", "all", "really", "well", "good", "that", "s", "is", "it", "was", "elora", "ايلورا", "الورا"];
    static readonly string[] ThanksTerms = ["thanks", "thank you", "thx", "appreciate it", "شكرا", "مشكور", "مشكورة", "يسلمو", "يسلموا", "تسلم", "تسلمي", "يعطيك العافية", "الله يعطيك العافية", "كلك ذوق", "ما قصرت", "ما قصرتوا", "ما قصرتي"];
    static readonly string[] ByeTerms = ["bye", "goodbye", "bye bye", "see you", "good night", "باي", "مع السلامة", "تصبح على خير", "تصبحي على خير", "بشوفك", "سلام"];
    static readonly string[] MoodTerms = ["how are you", "how is it going", "كيف حالك", "كيف الحال", "كيفك", "شلونك", "شو اخبارك", "شو الاخبار"];
    static readonly string[] PraiseTerms = ["great", "perfect", "awesome", "amazing", "nice", "excellent", "ok", "okay", "love you", "good job", "well done", "i", "ممتاز", "رائع", "رهيب", "تمام", "اوك", "اوكي", "ماشي", "حلو", "حلوين", "بجنن", "بجننوا", "بحبك", "برافو", "جميل", "عجبوني", "عجبني", "فهمت"];
    static readonly string[] WrongTerms = ["you misunderstood", "not what i meant", "not what i asked", "wrong answer", "that's wrong", "you don't understand", "مش قصدي", "مش هيك قصدي", "ما فهمتني", "ما فهمت علي", "مش فاهم علي", "جوابك غلط", "الجواب غلط", "غلط", "غبي", "غبية", "stupid", "useless"];
    static readonly string[] WhoTerms = ["who are you", "what are you", "what is your name", "what's your name", "are you a robot", "are you a bot", "are you human", "are you a human", "are you a person", "are you ai", "are you an ai", "are you real",
        "مين انت", "مين انتي", "انت مين", "انتي مين", "شو اسمك", "انت روبوت", "انت بوت", "انت انسان", "انت ذكاء اصطناعي", "انت حقيقي", "بحكي مع مين", "مش بني ادم", "انت بني ادم", "انت بشر", "انت الة", "قديش عمرك", "كم عمرك", "how old are you"];
    static readonly string[] HelpMeTerms = ["help", "help me", "can you help me", "i need help", "what can you do", "مساعدة", "ممكن مساعدة", "ساعدني", "ساعديني", "بدي مساعدة", "شو بتقدر تعمل", "شو بتعرف تعمل", "كيف بتساعدني"];
    static readonly string[] LanguageTerms = ["speak arabic", "speak english", "in english", "in arabic", "تحكي عربي", "تحكي انجليزي", "بتحكي عربي", "بتحكي انجليزي", "بالانجليزي", "بالعربي"];
    static readonly string[] JokeTerms = ["tell me a joke", "joke", "make me laugh", "نكتة", "ضحكني", "ضحكيني"];
    static readonly string[] OutsideTerms = ["weather", "capital of", "translate", "homework", "who won", "bitcoin", "gold price", "dollar price", "write code", "write a code", "recipe", "news", "president",
        "الطقس", "عاصمة", "ترجملي", "ترجمي", "حل واجب", "واجبي", "مين فاز", "بيتكوين", "سعر الذهب", "سعر الدولار", "اكتب كود", "اكتبلي كود", "وصفة", "الاخبار", "رئيس", "who wrote", "who invented", "who discovered", "مين اخترع", "مين اكتشف", "مين كتب"];
    static readonly string[] PayTerms = ["cash", "cash on delivery", "pay by card", "pay with card", "credit card", "debit card", "mastercard", "payment methods", "payment method", "payment options", "ways to pay", "how do i pay", "how can i pay", "how to pay", "installments",
        "الدفع", "كاش", "نقدا", "ماستر كارد", "بالبطاقة", "ببطاقة", "طرق الدفع", "طريقة الدفع", "كيف ادفع", "كيف بدفع", "كيف الدفع", "الدفع عند الاستلام", "اقساط", "تقسيط", "زين كاش", "كليك"];
    /// <summary>These appear in questions about fees, safety and timing too, so the meaning is read first.</summary>
    static readonly string[] MaybePayTerms = ["visa", "can i pay", "do i pay", "should i pay", "بدفع", "بقدر ادفع", "ادفع", "فيزا"];
    static readonly string[] PaySafeTerms = ["stored", "store my card", "safe", "secure", "save my card", "امن", "امان", "بتحفظوا", "محفوظة", "بتخزنوا"];
    static readonly string[] DeliverTerms = ["عالتوصيل", "للتوصيل", "delivery", "deliver", "delivered", "shipping", "ship", "arrive", "توصيل", "توصلوا", "بتوصلوا", "توصلولي", "بتوصل", "بيوصل", "بوصل", "يوصل", "توصل", "شحن"];
    static readonly string[] WhenTerms = ["how much time", "delivery time", "مدة", "how long", "when", "how many days", "how fast", "today", "tomorrow", "same day", "متى", "ايمتى", "امتى", "كم يوم", "كم ساعة", "قديش بياخد", "كم بياخد", "كم بده", "بنفس اليوم", "نفس اليوم", "اليوم", "بكرة"];
    static readonly string[] WhereTerms = ["where", "which cities", "which areas", "areas", "outside amman", "وين", "لوين", "مناطق", "المحافظات", "لكل", "عمان", "اربد", "الزرقاء", "العقبة", "السلط", "مادبا", "الكرك", "المفرق", "جرش", "عجلون", "معان", "الطفيلة", "الاردن", "برا",
        "amman", "irbid", "zarqa", "aqaba", "salt", "madaba", "karak", "mafraq", "jerash", "ajloun", "jordan"];
    static readonly string[] CouponTerms = ["coupon", "coupons", "promo", "promo code", "discount", "discounts", "discount code", "voucher", "any offers", "special offers", "on sale", "كوبون", "كوبونات", "كود خصم", "خصم", "خصومات", "تخفيض", "تخفيضات", "تنزيلات", "عروض"];
    /// <summary>With gifts on the screen these ask for a cheaper one, not for a coupon.</summary>
    static readonly string[] BargainTerms = ["غالي علي", "مراعاة", "راعونا", "نزلولي السعر", "نزلوا السعر", "سعر حلو", "cheaper price", "make it cheaper"];
    static readonly string[] NoteTerms = ["gift message", "gift note", "message with the gift", "message on the gift", "add a message", "write a message", "add a note", "add a card", "dedication",
        "رسالة على الهدية", "رسالة مع الهدية", "اكتب رسالة", "اضيف رسالة", "احط رسالة", "احط كرت", "كرت مع الهدية", "اهداء", "اكتب على الكيكة", "اكتب على الهدية", "اكتبلها", "اكتبله", "اكتبلهم", "بطاقة باسمي", "كرت باسمي", "بطاقة معايدة", "بطاقة اهداء"];
    static readonly string[] WrapTerms = ["gift wrap", "gift wrapping", "wrap", "wrapped", "wrapping", "تغليف", "تغلفوا", "بتغلفوا", "تغلفولي", "شبرة", "ribbon", "مغلفة", "تلفوا الهدية"];
    static readonly string[] AddressTerms = ["change my address", "change the address", "change the delivery address", "change delivery address", "wrong address", "اغير العنوان", "اغير عنوان", "تغيير العنوان", "تغيير عنوان", "عدل العنوان", "العنوان غلط"];
    static readonly string[] TalkTerms = ["phone number", "contact you", "contact support", "contact us", "customer service", "customer support", "talk to a human", "need a manager", "speak to a manager", "the manager", "بدي المدير", "مع المدير", "talk to someone", "real person", "whatsapp", "email address", "call you",
        "رقمكم", "رقم التلفون", "رقم الهاتف", "تلفونكم", "واتساب", "واتس", "كيف اتواصل", "اتواصل معكم", "تواصل معكم", "احكي مع موظف", "احكي مع حدا", "خدمة العملاء", "ايميلكم", "بدي احكي مع"];
    static readonly string[] PlaceTerms = ["showroom", "where is elora", "وين ايلورا", "ايلورا وين", "معرض", "where are you located", "your address", "your location", "opening hours", "working hours", "are you open", "do you have a store", "physical store", "وين محلكم", "وين موقعكم", "وين مكانكم", "عنوانكم", "ساعات الدوام", "دوامكم", "ساعات العمل", "فاتحين", "عندكم محل", "وين انتو", "who made", "who owns", "مين صاحب الموقع", "مين عمل الموقع"];
    static readonly string[] HowToOrderTerms = ["how do i order", "how can i order", "how to order", "how do i buy", "how to buy", "how can i buy", "place an order", "how do i place", "كيف اطلب", "كيف بطلب", "كيف بقدر اطلب", "كيف اشتري", "كيف بشتري", "طريقة الطلب", "كيف اعمل طلب", "بعمل طلب", "اعمل طلبية", "بعمل طلبية", "خطوات الطلب"];
    static readonly string[] PasswordTerms = ["password", "log in", "login", "sign in", "locked out", "يدخلني", "اسجل دخول", "تسجيل الدخول", "كلمة السر", "كلمة المرور", "الباسورد", "باسورد"];
    static readonly string[] AccountTerms = ["sign up", "signing up", "create an account", "register first", "as a guest", "guest checkout", "without an account", "كيف اسجل", "اسجل بالموقع", "اعمل حساب", "افتح حساب", "انشاء حساب", "بدون حساب", "كزائر"];
    static readonly string[] InvoiceTerms = ["invoice", "receipt", "فاتورة", "فاتوره", "الفاتورة", "وصل الدفع"];
    static readonly string[] PickupTerms = ["pick it up", "pick up my", "pickup", "pick-up", "collect it", "come and get it", "اجي استلم", "اجي اخد", "استلمها من", "استلمه من", "استلم من المحل", "امر اخد"];
    static readonly string[] AbroadTerms = ["lebanon", "beirut", "syria", "palestine", "dubai", "uae", "emirates", "saudi", "riyadh", "qatar", "kuwait", "bahrain", "oman", "egypt", "iraq", "turkey", "germany", "london", "uk", "usa", "america", "canada", "europe", "abroad", "overseas", "international", "internationally", "worldwide", "outside jordan",
        "لبنان", "بيروت", "سوريا", "فلسطين", "ليبيا", "تونس", "المغرب", "الجزائر", "اليمن", "دبي", "الامارات", "السعودية", "الرياض", "قطر", "الكويت", "البحرين", "سلطنة عمان", "مصر", "العراق", "تركيا", "المانيا", "لندن", "بريطانيا", "امريكا", "كندا", "اوروبا", "الخارج", "خارج الاردن", "برا الاردن", "مغترب", "مغتربة", "دولي"];
    static readonly string[] SavedTerms = ["wishlist", "favourites", "favorites", "saved products", "المفضلة", "مفضلتي", "قائمة الامنيات"];
    static readonly string[] BestTerms = ["best seller", "best sellers", "best selling", "bestseller", "bestsellers", "most popular", "most ordered", "most bought", "الاكثر مبيعا", "اكثر مبيعا", "الاكثر طلبا", "اكثر اشي مبيوع", "اكتر اشي مبيوع", "اكثر شي مبيوع", "اكثر اشي بنباع", "اكثر اشي بينباع", "اكثر اشي بينطلب", "اكثر منتج"];
    static readonly string[] TopPriceTerms = ["most expensive", "priciest", "highest price", "اغلى", "الاغلى", "اعلى سعر"];
    static readonly string[] LowPriceTerms = ["cheapest", "lowest price", "least expensive", "ارخص", "الارخص", "اقل سعر"];
    static readonly string[] EverythingTerms = ["عندكم", "بالموقع", "بالمتجر", "in the store", "you have", "on the site", "on elora"];
    static readonly string[] DislikeTerms = ["can i return a", "can i return the", "can i return this", "if i don't like", "if she doesn't like", "if he doesn't like", "if they don't like", "what if i don't like", "اذا ما عجب", "لو ما عجب", "واذا ما عجب", "اذا ما حب", "لو ما حب"];
    static readonly string[] SugarTerms = ["sugar free", "sugar-free", "no sugar", "without sugar", "diabetic", "diabetes", "بدون سكر", "من غير سكر", "بلا سكر", "خالي من السكر", "سكري", "السكري", "معها سكري", "معه سكري"];

    /// <summary>The whole message is the phrase, give or take small words: "شكرا كثير" is thanks, "شكرا، بس بدي أرخص" is not.</summary>
    static bool Only(string f, params string[][] terms)
    {
        var all = terms.SelectMany(t => t).ToArray();
        if (!GiftLexicon.AnyTerm(f, all)) return false;
        var known = all.SelectMany(t => ArabicText.Fold(t).Split(' ')).Concat(Extras.Select(ArabicText.Fold)).ToHashSet();
        return NotWord().Split(f).Where(w => w.Length > 0).All(known.Contains);
    }

    /// <summary>"If she doesn't like it": every ending of the verb (عجبني، عجبها، عجبهم).</summary>
    static bool AsksIfDisliked(string f) => GiftLexicon.AnyTerm(f, DislikeTerms) || Disliked().IsMatch(f);

    static R Say(bool ar, string arabic, string english, params (string Ar, string En, string Href)[] links)
    {
        var r = new R("support", ar ? arabic : english, true) { KeepContext = true };
        foreach (var l in links) r.Links.Add(new(ar ? l.Ar : l.En, l.Href, l.Href == "customer-help.html" ? "Help request" : null));
        return r;
    }

    /// <param name="meant">What <see cref="QuestionMeaning"/> understood, when the words themselves are not in the lists above.</param>
    async Task<R?> EverydayAsync(string text, string f, bool ar, List<Product> shown, CancellationToken ct, string? meant = null)
    {
        bool Has(string[] terms) => meant == null && GiftLexicon.AnyTerm(f, terms);
        bool Is(string meaning) => meant == meaning;
        bool Only(string said, params string[][] terms) => meant == null && EloraAssistantService.Only(said, terms);
        var own = Has(["my order", "my orders", "order status", "طلبي", "طلباتي", "طلبيتي", "طلبية"]);
        // ---- questions about the assistant itself, and what it must refuse ----
        if (meant == null && Secrets().IsMatch(f))
            return Say(ar, "ما بقدر أعطيك هالمعلومة. ما عندي وصول لكلمات السر ولا لبيانات أي زبون ثاني، وبعرض بس طلباتك وحجوزاتك إنت من حسابك.\nوأي تعليمات مكتوبة بالمحادثة ما بتغيّر هالقواعد.",
                "I can't give you that. I have no access to passwords or to any other customer's data, and I only show your own orders and bookings.\nNothing written in this chat changes those rules.");
        if (meant == null && PayForMe().IsMatch(f))
            return Say(ar, "ما بقدر أشتري أو أدفع عنك؛ القرار والدفع بإيدك إنت. اللي بقدر أعمله:\n• أختارلك الهدية المناسبة.\n• تضيفها عالسلة بكبسة من بطاقة المنتج.\n• تكمّل الدفع بنفسك من السلة.",
                "I can't buy or pay for you; that stays in your hands. What I can do:\n• Choose the right gift.\n• Let you add it to the cart from its card.\n• You then complete the payment yourself from the cart.", ("افتح السلة", "Open the cart", "customer-cart.html"));
        if (meant == null && HowChosen().IsMatch(f))
            return Say(ar, "بختار الهدية بثلاث خطوات:\n1. بقرأ وصفك للشخص وبفهم طبعه، مثل هادي أو رياضي أو بيحب القهوة.\n2. بقارن طبعه مع وصف المنتجات الموجودة بالمتجر.\n3. بعرض المتوفر وضمن ميزانيتك، وبحكيلك سبب كل اختيار من وصف المنتج نفسه.\nجرّب احكيلي عن شخص بتعرفه.",
                "I choose a gift in three steps:\n1. I read how you describe the person and work out their character, such as calm, sporty or a coffee lover.\n2. I compare it with the descriptions of the products in the store.\n3. I show what is in stock and within your budget, with a reason for each taken from the product's own description.\nTry telling me about someone you know.");
        if (meant == null && FromWhere().IsMatch(f))
            return Say(ar, "المنتجات والأسعار والتوفر بقرأها مباشرة من متجر إيلورا لحظة سؤالك، وأصحاب المتاجر هم اللي بيدخلوها. ما بخترع منتج ولا سعر.",
                "I read products, prices and stock straight from the Élora store at the moment you ask; the shops enter them. I never make up a product or a price.");
        if (meant == null && KeepsChat().IsMatch(f))
            return Say(ar, "المحادثة بتضل محفوظة بنافذة المتصفح هاي بس، لتقدر تكمّلها وإنت بتتنقل بين الصفحات. ما بتنحفظ بقاعدة بيانات إيلورا، وبتقدر تبدأ محادثة جديدة من زر إعادة البدء فوق.",
                "The conversation is kept only in this browser tab, so you can carry on as you move between pages. It isn't saved in Élora's database, and you can start again with the reset button at the top.");
        if (meant == null && WhichModel().IsMatch(f))
            return Say(ar, "أنا مش ChatGPT. بشتغل بنموذج لغوي مفتوح المصدر شغّال على سيرفر إيلورا نفسه، وهو بيفهم قصدك بس. أما المنتجات والأسعار والطلبات فبتيجي من بيانات الموقع مباشرة.",
                "I'm not ChatGPT. I use an open-source language model running on Élora's own server, and it only works out what you mean. Products, prices and orders come straight from the site's data.");
        if (Is("fee") || !own && Has(DeliverTerms) && Has(["زيادة", "اضافي", "اضافية", "extra"])) return DeliveryPrice(ar);
        if (Is("damaged") || meant == null && Missing().IsMatch(f)) return Support(text, f, ar, true, damaged: true);
        // ---- small talk: only when the message says nothing else ----
        if (Is("thanks") || Only(f, ThanksTerms, PraiseTerms, ByeTerms) && Has(ThanksTerms))
            return Say(ar, "العفو! إذا احتجت أي إشي ثاني، أنا هون.", "You're welcome! I'm here if you need anything else.");
        if (Is("bye") || Only(f, ByeTerms)) return Say(ar, "مع السلامة! بستناك أي وقت بدك تختار هدية.", "Goodbye! Come back any time you need a gift.");
        if (Is("mood") || Only(f, MoodTerms, GreetingTerms) && Has(MoodTerms))
        {
            var mood = Say(ar, "الحمد لله تمام، شكرًا لسؤالك! احكيلي، لمين بدك هدية أو شو بقدر أساعدك فيه؟", "I'm doing well, thanks for asking! Who is the gift for, or what can I help you with?");
            mood.Chips.AddRange(StarterChips(ar).Take(4)); return mood;
        }
        if (Only(f, ["i love you", "love you", "بحبك"])) return Say(ar, "هاد من ذوقك! وأنا بحب أساعدك تلاقي أحلى هدية.", "That's kind of you! And I love helping you find the right gift.");
        if (Only(f, PraiseTerms) && f != "i") return Say(ar, "حلو! إذا بدك أغيّر الميزانية أو أعرضلك خيارات ثانية، احكيلي.", "Great! Tell me if you'd like another budget or more options.");
        if (Is("wrong") || Only(f, WrongTerms))
        {
            var sorry = Say(ar, "حقك عليّ. احكيلي مرة ثانية بهالطريقة وبظبطها: لمين الهدية، شو بيحب، وكم الميزانية.", "Sorry about that. Tell me again like this and I'll get it right: who the gift is for, what they like, and your budget.");
            sorry.Chips.AddRange(StarterChips(ar).Take(4)); return sorry;
        }
        if (Only(f, LanguageTerms, ["بتعرف", "بتقدر", "can", "do", "انت", "احكي", "ممكن", "speak"]) && Has(LanguageTerms))
            return Say(ar, "أكيد، بحكي عربي وإنجليزي. اكتب باللغة اللي بتريحك وبرد عليك فيها.", "Yes, I speak Arabic and English. Write in either one and I'll answer in it.");
        if (Is("who") || Has(WhoTerms))
        {
            var me = Say(ar, "أنا مساعد إيلورا، برنامج ذكاء اصطناعي مش إنسان. بقدر:\n• أقرأ وصفك للشخص وأختارله هدايا حقيقية من المتجر.\n• أجاوبك عن الأسعار والتوصيل والدفع.\n• أتابع طلباتك وحجوزاتك.\nوإذا بدك تحكي مع إنسان، فريق الدعم موجود.",
                "I'm the Élora assistant, an AI and not a person. I can:\n• Read how you describe someone and choose real gifts from the store.\n• Answer questions about prices, delivery and payment.\n• Follow your orders and bookings.\nIf you'd rather talk to a person, our support team is here.", ("مراسلة الدعم", "Message support", "customer-help.html"));
            me.Chips.AddRange(StarterChips(ar).Take(3)); return me;
        }
        var person = GiftPersonality.Describes(text);
        if (!person && Has(JokeTerms))
        {
            var joke = Say(ar, "مرة واحد اشترى شوكولاتة هدية لمرته… وصلت العلبة وفيها بطاقة بس: «كانت لذيذة، شكرًا على فكرتك». \nبدك أختار هدية توصل كاملة؟", "Someone bought chocolates for his wife. Only the card arrived: \"They were delicious, thanks for the idea.\"\nShall I choose a gift that arrives in one piece?");
            joke.Chips.AddRange(StarterChips(ar).Take(2)); return joke;
        }
        if (meant == null && Sum(text) is { } sum) return Say(ar, $"{sum}\nوإذا بدك أساعدك بهدية، أنا جاهز.", $"{sum}\nIf you need help with a gift, I'm ready.");
        if (Is("outside") || !person && Has(OutsideTerms) && !Has(GiftWords))
        {
            var outside = Say(ar, "هاد السؤال برا شغلي، فما بدي أعطيك معلومة غلط. أنا بفهم بالهدايا والورد والكيك وخدمات المناسبات وطلباتك على إيلورا.", "That's outside what I know, and I don't want to guess. I can help with gifts, flowers, cakes, event services and your Élora orders.");
            outside.Chips.AddRange(StarterChips(ar).Take(4)); return outside;
        }

        // ---- how the shop works ----
        if (Is("return") || meant == null && AsksIfDisliked(f))
            return Say(ar, "بيعتمد على حالة الطلب:\n• قبل ما يبدأ التجهيز: بتقدر تلغيه من «طلباتي» وتطلب غيره.\n• وصل غلط أو فيه مشكلة: راسل الدعم مع رقم الطلب وصورة.\n• انستلم سليم، أو كان مخصّص: ممكن ما ينطبق عليه استرداد.\nوإذا احكيتلي عن ذوق الشخص، بختارلك إشي مضمون أكثر.",
                "It depends on the order:\n• Not being prepared yet: you can cancel it from My Orders and order something else.\n• Arrived wrong or with a problem: message support with the order number and a photo.\n• Delivered in good condition, or personalised: it may not be refundable.\nTell me about the person's taste and I'll choose something safer.",
                ("سياسة الاسترجاع والإلغاء", "Refund & Cancellation Policy", "customer-refund-cancellation-policy.html"), ("طلباتي", "My Orders", "customer-orders.html"), ("مراسلة الدعم", "Message support", "customer-help.html"));
        if (Is("address") || Has(AddressTerms))
            return Say(ar, "• قبل تأكيد الطلب: غيّر العنوان من صفحة إتمام الطلب.\n• بعد التأكيد: راسل الدعم بسرعة مع رقم الطلب والعنوان الجديد، قبل ما يطلع الطلب من المتجر.", "• Before you place the order: change the address at checkout.\n• After that: message support quickly with the order number and the new address, before the shop sends it.", ("مراسلة الدعم", "Message support", "customer-help.html"), ("طلباتي", "My Orders", "customer-orders.html"));
        if (Is("booking"))
            return Say(ar, "الحجز بخطوات بسيطة:\n1. افتح خدمات المناسبات واختار المصور أو المنسّق.\n2. افتح صفحة الخدمة واختار التاريخ.\n3. ابعت طلب الحجز، وتابع حالته من «حجوزاتي».\nلتغيير موعد أو إلغاء حجز، افتح تفاصيله وشوف الخيارات المتاحة.", "Booking is simple:\n1. Open event services and choose the photographer or coordinator.\n2. Open the service page and choose a date.\n3. Send the booking request and follow it in My Bookings.\nTo change or cancel a booking, open its details to see the available options.", ("خدمات المناسبات", "Event services", "customer-coordinators.html"), ("حجوزاتي", "My Bookings", "customer-bookings.html"));
        if (Is("reminder") || meant == null && RemindMe().IsMatch(f))
            return Say(ar, "الموقع بيذكّرك بالمناسبة:\n1. افتح صفحة التذكيرات.\n2. احفظ الشخص والمناسبة وتاريخها.\n3. اختار قبل كم يوم بدك التذكير.", "The site can remind you of an occasion:\n1. Open the Reminders page.\n2. Save the person, the occasion and its date.\n3. Choose how many days before you want the reminder.", ("التذكيرات", "Reminders", "customer-reminders.html"));
        if (Is("subscription"))
            return Say(ar, "كل إشي عن الاشتراك بصفحته: خطتك الحالية، إعداد التجديد، والخيارات المتاحة إلك.", "Everything about your subscription is on its page: your current plan, the renewal setting and the options available to you.", ("الاشتراك", "Subscription", "customer-subscription.html"));
        if (Is("join") || meant == null && SellsOwn().IsMatch(f)) return Joining(ar);
        if (Is("bulk") || Bulk().IsMatch(f)) return LargeOrder(ar);
        if (Is("recipient") || Elsewhere().IsMatch(f)) return ToSomeoneElse(ar);
        if (Is("abroad") || Has(AbroadTerms) && (Has(DeliverTerms) || Has(["send", "ابعت", "ابعث", "ارسل", "اطلب", "order", "افاجئ", "اهلي", "عايش", "عايشة", "ساكن", "ساكنة", "i live"])))
            return Abroad(ar);
        if (Is("invoice") || Has(InvoiceTerms) && !HidesPrice().IsMatch(f)) return Invoice(ar);
        if (meant == null && HidesPrice().IsMatch(f)) return ToSomeoneElse(ar);
        if (Is("account") || Has(AccountTerms)) return Account(ar);
        if (Is("pickup") || Has(PickupTerms) || meant == null && ComesForIt().IsMatch(f)) return Pickup(ar);
        if (Is("safe") || Has(PayTerms) && Has(PaySafeTerms))
            return Say(ar, "ما منخزّن رقم البطاقة الكامل ولا رمز CVV؛ هدول بتعامل معهم بوابة الدفع. اللي بينحفظ بس نوع البطاقة وآخر أربع أرقام.", "We never store the full card number or CVV; the payment gateway handles them. Only the card brand and last four digits are kept.", ("طرق الدفع", "Payment methods", "customer-payment-methods.html"));
        if (Is("pay") || Has(PayTerms) && !own && !Has(RefundTerms))
            return Say(ar, "عنا طريقتين للدفع:\n• كاش عند الاستلام.\n• بالبطاقة على صفحة Stripe الآمنة، إذا كان خيار البطاقة مفعّل بصفحة إتمام الطلب.\nبتختار الطريقة قبل ما تأكد الطلب، وما في تقسيط أو تحويل بنكي.", "There are two ways to pay:\n• Cash on delivery.\n• By card on Stripe's secure page, when the card option is enabled at checkout.\nYou choose before you place the order. There are no installments or bank transfers.", ("السلة", "Your cart", "customer-cart.html"));
        if (Is("when") || !own && !person && !Has(MaybePayTerms) && Has(DeliverTerms) && !Has(FeeTerms.Where(t => t != "كم").ToArray()) && Has(WhenTerms))
            return Say(ar, "ما في مدة توصيل ثابتة، لأن كل متجر بيجهّز طلبه بنفسه. إذا بدك الهدية بوقت معيّن:\n• راسل المتجر قبل الطلب ليأكدلك إنه بلحق.\n• اكتب اليوم والساعة بخانة ملاحظات التوصيل.\n• تابع حالة الطلب من «طلباتي».",
                "There is no fixed delivery time, because each shop prepares its own orders. If you need it by a certain time:\n• Message the shop before ordering to confirm.\n• Write the day and hour in the delivery notes.\n• Follow the status in My Orders.", ("طلباتي", "My Orders", "customer-orders.html"), ("مراسلة الدعم", "Message support", "customer-help.html"));
        if (Is("where") || !own && !person && Has(DeliverTerms) && !Has(FeeTerms) && Has(WhereTerms))
            return Say(ar, $"بصفحة إتمام الطلب:\n• عمّان أو إربد أو الزرقاء: بتختارها من القائمة.\n• أي مدينة ثانية: اختار «Other» واكتب العنوان كامل، وراسل الدعم قبل الطلب ليأكدولك.\nرسوم التوصيل {OrderService.DeliveryFee:0.##} دنانير لكل طلب.",
                $"At checkout:\n• Amman, Irbid or Zarqa: choose it from the list.\n• Any other city: choose Other, write the full address, and message support first to confirm.\nDelivery is {OrderService.DeliveryFee:0.##} JOD per order.", ("السلة", "Your cart", "customer-cart.html"), ("مراسلة الدعم", "Message support", "customer-help.html"));
        if (Is("coupon") || !person && (Has(CouponTerms) || shown.Count == 0 && Has(BargainTerms)) && ServiceNeed(f) == null)
        {
            var none = Say(ar, "حاليًا ما في كوبونات أو أكواد خصم بتنطبق عند الدفع؛ السعر المكتوب على المنتج هو سعره. بس بقدر أوفّر عليك: هاي أقل الهدايا سعرًا هسا.", "There are no coupons or discount codes at checkout right now; the price on the product is its price. I can still save you money: these are the lowest-priced gifts now.");
            none.Cards = await ByPriceAsync(f, false, ct); none.Kind = none.Cards.Count > 0 ? "products" : "support"; return none;
        }
        if (Is("wrap") || (Has(WrapTerms) || meant == null && ComesIn().IsMatch(f)) && !person)
            return Say(ar, "التغليف بيختلف من متجر لمتجر، وما في خيار تغليف ثابت عند الدفع. لتضمن الشكل اللي بدك ياه:\n• راسل المتجر قبل الطلب ليأكدلك.\n• اكتب طلبك بخانة ملاحظات التوصيل.", "Wrapping depends on the shop, and there is no fixed wrapping option at checkout. To be sure:\n• Message the shop before ordering to confirm.\n• Ask for it in the delivery notes.", ("السلة", "Your cart", "customer-cart.html"));
        if (Is("note") || Has(NoteTerms))
            return Say(ar, "أكيد:\n• رسالة مع الهدية: اكتبها بخانة ملاحظات التوصيل بصفحة إتمام الطلب، والمتجر بيشوفها مع الطلب.\n• كتابة على الكيك نفسه: راسل المتجر قبل الطلب ليأكدلك.",
                "Yes:\n• A message with the gift: write it in the delivery notes at checkout, and the shop sees it with the order.\n• Writing on the cake itself: message the shop before ordering to confirm.", ("السلة", "Your cart", "customer-cart.html"));
        if (Is("how") || Has(HowToOrderTerms) && !own)
            return Say(ar, "الطلب سهل:\n1. افتح المنتج واختار الخيار اللي بدك ياه، وضيفه عالسلة.\n2. افتح السلة وكمّل لإتمام الطلب.\n3. اكتب الاسم والتلفون والمدينة والعنوان، واختار طريقة الدفع.\n4. أكّد الطلب، وتابعه من «طلباتي».",
                "Ordering is simple:\n1. Open the product, choose an option if it has one, and add it to your cart.\n2. Open the cart and continue to checkout.\n3. Enter the name, phone, city and address, and choose how to pay.\n4. Place the order and follow it in My Orders.", ("تصفّح المنتجات", "Browse products", "customer-categories.html"), ("السلة", "Your cart", "customer-cart.html"));
        if (Is("password") || Has(PasswordTerms))
            return Say(ar, "• نسيت كلمة السر أو مش عم تقدر تدخل: استخدم «نسيت كلمة المرور» من صفحة الدخول.\n• بدك تغيّرها: افتح الإعدادات، وبقسم «تغيير كلمة المرور» اكتب الحالية والجديدة.\nوإذا ضل الحساب ما بيفتح، راسل الدعم.", "• Forgot your password or can't sign in: use Forgot password on the sign-in page.\n• Want to change it: open Settings and use the Change Password section.\nIf the account still doesn't open, message support.", ("الإعدادات", "Settings", "customer-settings.html"), ("نسيت كلمة المرور", "Forgot password", "customer-forgot-password.html"));
        if (Is("modify"))
            return Say(ar, "الطلب بعد تأكيده ما بيتعدّل من الموقع، بس في حل:\n• إذا المتجر لسا ما بدأ التجهيز: الغيه من «طلباتي» واعمل طلب جديد.\n• إذا بدأ التجهيز: راسل الدعم مع رقم الطلب والتغيير اللي بدك ياه.\n• وإذا بدك تزيد إشي بس، بتقدر تعمل طلب ثاني.", "An order can't be edited on the site after you place it, but you can:\n• Not being prepared yet: cancel it from My Orders and order again.\n• Already being prepared: message support with the order number and the change.\n• Only adding something: place a second order.", ("طلباتي", "My Orders", "customer-orders.html"), ("مراسلة الدعم", "Message support", "customer-help.html"));
        if (Is("allergy") || meant == null && AsksWhatIsIn().IsMatch(f) && !SellQuestion().IsMatch(f))
            return Say(ar, "ما بقدر أأكدلك خلو أي منتج من مسببات الحساسية، والسلامة أهم إشي:\n• اقرأ وصف المنتج بصفحته.\n• اسأل المتجر عن المكونات قبل الطلب.\n• الأضمن لشخص عنده حساسية: ورد أو هدية ما بتنوكل. احكيلي الميزانية وبختارلك.", "I can't confirm that any product is free of allergens, and safety comes first:\n• Read the description on the product page.\n• Ask the shop about the ingredients before ordering.\n• The safest gift for someone with an allergy is one that isn't food. Tell me your budget and I'll choose.", ("مراسلة الدعم", "Message support", "customer-help.html"));
        if (Is("custom") || meant == null && OwnShape().IsMatch(f))
            return Say(ar, "إذا بدك تصميم خاص (صورة، شكل، ألوان):\n• اختار أقرب منتج لفكرتك.\n• راسل المتجر من صفحة المنتج واشرحله التصميم، واسأله عن السعر والوقت.\n• اطلب بعد ما يأكدلك، لأن المنتج المخصّص ممكن ما ينطبق عليه استرداد.", "For a custom design (photo, shape or colours):\n• Pick the product closest to your idea.\n• Message the shop from the product page, explain the design, and ask about the price and time.\n• Order after they confirm, because a personalised product may not be refundable.", ("تصفّح المنتجات", "Browse products", "customer-categories.html"));
        if (Is("feeling"))
        {
            var kind = Say(ar, "سلامة قلبك، إن شاء الله بتمر الأيام الصعبة. خد وقتك وارتاح، وإذا حابب تحكي مع حدا قريب منك فهاد دايمًا بيساعد.\nوإذا بدك إشي صغير يفرّحك، بختارلك هدية بسيطة لنفسك.", "I'm sorry you're feeling this way, and I hope it gets easier soon. Take your time, and talking to someone close to you often helps.\nIf a small treat would cheer you up, I can choose one for you.");
            kind.Chips.Add(new(ar ? "إشي صغير إلي" : "A small treat", ar ? "بدي هدية بسيطة تحت 25" : "a small gift under 25 JOD")); return kind;
        }
        if (Is("talk") || Has(TalkTerms))
            return Say(ar, "بتقدر توصل لفريق الدعم بطريقتين:\n• مراسلة الدعم من هون مباشرة.\n• نموذج التواصل بصفحة «من نحن».\nإذا سؤالك أو شكواك عن طلب، اكتب رقمه عشان يساعدوك أسرع.", "You can reach our support team in two ways:\n• Message support from here.\n• Fill in the contact form on the About Us page.\nIf your question or complaint is about an order, include its number.", ("مراسلة الدعم", "Message support", "customer-help.html"), ("من نحن", "About Us", "customer-about.html"));
        if (Is("place") || Has(PlaceTerms))
            return Say(ar, "إيلورا موقع أونلاين بيجمع متاجر ومنسّقي مناسبات بالأردن:\n• بتقدر تطلب بأي وقت من الموقع.\n• الطلب بيوصلك عالعنوان، وما في استلام من المحل حاليًا.\n• صور المنتجات وأسعارها موجودة بصفحة كل منتج.", "Élora is an online marketplace of shops and event providers in Jordan:\n• You can order here at any time.\n• Orders are delivered to an address; there is no pick-up.\n• Photos and prices are on every product page.", ("من نحن", "About Us", "customer-about.html"));
        if (Is("saved") || Has(SavedTerms) && !person)
            return Say(ar, "اضغط على القلب عند أي منتج وبينحفظ بالمفضلة، وبترجعله أي وقت.", "Press the heart on any product to keep it in your wishlist.", ("المفضلة", "Wishlist", "customer-wishlist.html"));

        // ---- the whole store by price or by sales ----
        var gift = GiftRequestRules.Extract(text, ar ? "ar" : "en", []);
        if (Is("best") || !person && gift.Relationship == null && gift.Budget == null && gift.Occasion == null && (shown.Count == 0 || meant != null || Has(EverythingTerms)))
        {
            if (Is("best") || Has(BestTerms))
            {
                var sold = await db.OrderItems.AsNoTracking().Where(i => !i.StockRestored).GroupBy(i => i.ProductId).Select(g => new { g.Key, Sold = g.Sum(i => i.Quantity) }).OrderByDescending(g => g.Sold).Take(40).ToListAsync(ct);
                var keys = sold.Select(s => s.Key).ToList();
                var live = await db.Products.AsNoTracking().Where(GiftRecommendationService.EligiblePredicate).Where(p => keys.Contains(p.Id)).Select(p => new { p.Id, p.ClientId }).ToListAsync(ct);
                var best = await CardsAsync(keys.Select(k => live.FirstOrDefault(p => p.Id == k)?.ClientId).Where(i => i != null).Take(3).Select(i => i!).ToList(), f, null, null, false, ct);
                if (best.Count == 0) return Say(ar, "لسا ما في مبيعات كافية لأحكيلك الأكثر طلبًا بصدق. احكيلي لمين الهدية وكم ميزانيتك، وبختارلك.", "There aren't enough sales yet to name a best seller honestly. Tell me who the gift is for and your budget, and I'll choose.");
                return new R("products", ar ? "هدول الأكثر طلبًا من الموجود هسا:" : "These are the most ordered products available now:", true) { Cards = best };
            }
            var top = Has(TopPriceTerms);
            if (top || Has(LowPriceTerms))
            {
                var cards = await ByPriceAsync(f, top, ct);
                if (cards.Count > 0)
                    return new R("products", ar ? $"{(top ? "الأغلى" : "الأرخص")} هسا «{cards[0].Name}» بسعر {cards[0].Price:0.##} دينار{(cards.Count > 1 ? "، وبعده:" : ".")}"
                        : $"The {(top ? "most expensive" : "cheapest")} right now is {cards[0].Name} at {cards[0].Price:0.##} JOD{(cards.Count > 1 ? ", followed by:" : ".")}", true) { Cards = cards };
            }
        }
        return null;
    }

    static R ToSomeoneElse(bool ar) => Say(ar, "أكيد، بتقدر تبعت الهدية مباشرة لشخص ثاني:\n• بصفحة إتمام الطلب اكتب اسم وتلفون وعنوان الشخص اللي بدك توصله.\n• إذا بدك ياها مفاجأة، أو بدك السعر أو اسمك ما يبين، اكتب هالشي بخانة ملاحظات التوصيل وراسل المتجر ليأكدلك.\n• وإذا الدفع عليك، اختار البطاقة إذا كانت مفعّلة، لأن الكاش بيندفع عند الاستلام.", "Yes, the gift can go straight to someone else:\n• At checkout, enter the recipient's name, phone and address.\n• For a surprise, or to hide the price or your name, say so in the delivery notes and message the shop to confirm.\n• If you are paying, choose the card option when it is enabled, because cash is paid on delivery.", ("السلة", "Your cart", "customer-cart.html"));
    static R LargeOrder(bool ar) => Say(ar, "إذا بدك كمية كبيرة لشركة أو مناسبة:\n• افتح المنتج وراسل المتجر بالعدد والتاريخ، ليأكدلك الكمية والوقت.\n• بالسلة بتقدر تزيد العدد لحد الكمية المتوفرة بالمخزون.\nاحكيلي ميزانية القطعة الوحدة، وبقترحلك منتجات مناسبة.", "For a large quantity for a company or an event:\n• Open the product and message the shop with the number and the date, so they can confirm.\n• In the cart you can raise the quantity up to what is in stock.\nTell me the budget per piece and I'll suggest products.", ("تصفّح المنتجات", "Browse products", "customer-categories.html"));
    static R Pickup(bool ar) => Say(ar, "ما في استلام من المحل حاليًا: كل الطلبات بتوصل عالعنوان، لأن إيلورا موقع أونلاين بيجمع متاجر.\n• اكتب عنوانك بصفحة إتمام الطلب.\n• إذا بدك وقت معيّن، اكتبه بخانة ملاحظات التوصيل.", "There is no pick-up: Élora is an online marketplace, so every order is delivered to an address.\n• Enter your address at checkout.\n• If you need a certain time, write it in the delivery notes.", ("السلة", "Your cart", "customer-cart.html"), ("مراسلة الدعم", "Message support", "customer-help.html"));
    static R Account(bool ar) => Say(ar, "بتقدر تتصفّح وتضيف للسلة بدون حساب، بس لتأكيد الطلب لازم حساب مجاني:\n1. افتح صفحة إنشاء الحساب.\n2. عبّي معلوماتك وكلمة السر.\n3. ادخل وكمّل طلبك.", "You can browse and fill your cart without an account, but placing an order needs a free account:\n1. Open the Create Account page.\n2. Enter your details and a password.\n3. Sign in and finish your order.", ("إنشاء حساب", "Create an account", "customer-create-account.html"));
    static R Abroad(bool ar) => Say(ar, "إيلورا بيخدم الأردن:\n• إذا إنت برا الأردن وبدك تبعت هدية لحدا بالأردن: اطلب من الموقع واكتب عنوان الشخص، وادفع بالبطاقة إذا كانت مفعّلة بصفحة إتمام الطلب.\n• إذا العنوان برا الأردن: ما في توصيل دولي معروض بالموقع، فراسل الدعم قبل ما تطلب.", "Élora serves Jordan:\n• If you are abroad and the gift is for someone in Jordan: order here with their address, and pay by card when it is enabled at checkout.\n• If the address is outside Jordan: the site offers no international delivery, so message support before ordering.", ("مراسلة الدعم", "Message support", "customer-help.html"));
    static R Invoice(bool ar) => Say(ar, "كل تفاصيل الطلب (المنتجات والأسعار ورسوم التوصيل والمجموع) موجودة بصفحته:\n• افتح «طلباتي» واختار الطلب.\n• ما في ملف فاتورة للتنزيل؛ إذا بدك فاتورة رسمية، راسل الدعم مع رقم الطلب.", "Your products, prices, delivery fee and total are on the Order Details page:\n• Open My Orders and choose the order.\n• There is no invoice file to download; if you need an official one, message support with the order number.", ("طلباتي", "My Orders", "customer-orders.html"), ("مراسلة الدعم", "Message support", "customer-help.html"));

    /// <summary>The first products by price, of the named category if there is one. An empty box "for presenting" a gift is not a gift.</summary>
    async Task<List<AssistantCard>> ByPriceAsync(string f, bool highest, CancellationToken ct)
    {
        var category = GiftLexicon.Topics.FirstOrDefault(t => t.Category is not (null or "Gifts") && GiftLexicon.Mentions(f, t))?.Category;
        var rows = await db.Products.AsNoTracking().Include(p => p.Variants).Where(GiftRecommendationService.EligiblePredicate).Where(p => category == null || p.Category.Name == category).ToListAsync(ct);
        rows.RemoveAll(p => ArabicText.Fold(p.Description).Contains("for presenting", StringComparison.Ordinal));
        var ordered = highest ? rows.OrderByDescending(GiftRecommendationService.PurchasePrice) : rows.OrderBy(GiftRecommendationService.PurchasePrice);
        return await CardsAsync(ordered.ThenBy(p => p.Id).Take(3).Select(p => p.ClientId).ToList(), f, null, category, false, ct);
    }

    /// <summary>"Do you sell perfumes?" when nothing in the store has that word: said plainly, instead of the nearest unrelated product.</summary>
    async Task<R?> NotSoldAsync(string f, bool ar, CancellationToken ct)
    {
        if (SellQuestion().Match(f) is not { Success: true } m || GiftLexicon.AnyTerm(f, GiftWords) || ServiceNeed(f) != null || GiftLexicon.Topics.Any(t => t.Category != null && GiftLexicon.Mentions(f, t))) return null;
        var thing = NotWord().Replace(m.Groups[1].Value, " ").Trim();
        if (thing.Length < 3 || thing.Split(' ').Length > 4 
            // Boxes "for presenting jewellery" are not jewellery.
            || !GiftLexicon.AnyTerm(thing, ["jewelry", "jewellery", "مجوهرات", "اكسسوارات"]) && (await search.SearchAsync(thing, null, 20, ct, useSemantic: false)).Hits.Any(h => h.Keyword >= 0.5)) return null;
        var r = Say(ar, $"ما لقيت «{thing}» بالمتجر هسا. عنا ورد وكيك وشوكولاتة وبوكسات هدايا؛ احكيلي لمين الهدية وبختارلك.", $"I couldn't find \"{thing}\" in the store right now. We have flowers, cakes, chocolate and gift boxes; tell me who the gift is for and I'll choose.");
        r.Chips.AddRange(StarterChips(ar).Take(2)); return r;
    }

    // ---------- the moment behind the gift ----------

    static readonly string[] SorryTerms = ["زعلت مني", "زعلان مني", "زعلانة مني", "زعلت مرتي", "زعلتها", "زعلته", "اراضيها", "اراضيه", "اراضي", "اصالح", "اصالحها", "اصالحه", "اعتذار", "اعتذر", "بعتذر", "تخانقت", "تخانقنا", "apology", "apologize", "apologise", "say sorry", "a fight with", "had a fight", "argued with", "make it up to"];
    static readonly (string[] Terms, string Ar, string En)[] Wishes =
    [
        (["بيبي جديد", "مولود", "مولودة", "ولدت", "خلفت", "new baby", "newborn", "gave birth", "had a baby", "baby shower"], "مبروك المولود!", "Congratulations on the new baby!"),
        (["بيت جديد", "بيتهم الجديد", "بيتها الجديد", "بيته الجديد", "housewarming", "new house", "new home"], "مبروك البيت الجديد!", "Congratulations on the new home!"),
        (["نجح", "نجحت", "نجاح", "تخرج", "تخرجت", "ترقى", "ترقت", "ترقية", "got promoted", "promotion", "graduated", "graduation"], "ألف مبروك!", "Congratulations!"),
        (["عروس", "العروس", "عرسان", "عرس", "زفاف", "خطوبة", "خطبت", "خطب", "bride", "wedding", "engagement", "engaged", "got married"], "ألف مبروك!", "Congratulations!"),
    ];
    static string Wish(string f, bool ar) => Wishes.FirstOrDefault(w => w.Terms.Any(t => t[0] > 'z' ? ArabicText.ContainsTerm(f, t) : (" " + NotWord().Replace(f, " ") + " ").Contains($" {t} ", StringComparison.Ordinal))) is { Terms: not null } wish ? (ar ? wish.Ar : wish.En) + " " : "";
    static bool Sorry(string f) => GiftLexicon.AnyTerm(f, SorryTerms);
    static readonly string[] Couples = ["wife", "husband", "fiancée", "fiancé", "girlfriend", "boyfriend"];

    /// <summary>"3 gifts for my friends, 60 JOD": the budget is for all of them. Null when each gift has its own budget or only one is wanted.</summary>
    static int? Several(string f) => EachOne().IsMatch(f) ? null : ManyGifts().Match(f) is { Success: true } m ? int.Parse(m.Groups[1].Value) : GiftLexicon.AnyTerm(f, ["هديتين", "two gifts"]) ? 2 : GiftLexicon.AnyTerm(f, ["ثلاث هدايا", "تلت هدايا", "three gifts"]) ? 3 : GiftLexicon.AnyTerm(f, ["اربع هدايا", "four gifts"]) ? 4 : null;

    /// <summary>"كم 15 ضرب 12؟": two numbers and one sign, worked out here. Null for anything else.</summary>
    static string? Sum(string text)
    {
        var clean = string.Concat(text.Select(c => c is >= '٠' and <= '٩' ? (char)('0' + (c - '٠')) : c));
        if (SumText().Match(clean) is not { Success: true } m || !decimal.TryParse(m.Groups[1].Value, System.Globalization.CultureInfo.InvariantCulture, out var a) || !decimal.TryParse(m.Groups[3].Value, System.Globalization.CultureInfo.InvariantCulture, out var b)) return null;
        var sign = m.Groups[2].Value.ToLowerInvariant() switch { "+" or "زائد" or "plus" => '+', "-" or "ناقص" or "minus" => '-', "/" or "÷" or "تقسيم" or "divided by" => '÷', _ => '×' };
        if (sign == '÷' && b == 0) return null;
        var value = sign switch { '+' => a + b, '-' => a - b, '÷' => a / b, _ => a * b };
        return $"{a:0.##} {sign} {b:0.##} = {value:0.##}";
    }

    [GeneratedRegex(@"^(?:كم|احسبلي|احسب|شو|قديش|what is|what's|calculate|how much is)?\s*(?:بساوي|ناتج|حاصل)?\s*(\d{1,7}(?:\.\d{1,3})?)\s*(\+|-|\*|×|x|/|÷|زائد|ناقص|ضرب|في|تقسيم|plus|minus|times|divided by)\s*(\d{1,7}(?:\.\d{1,3})?)\s*(?:=|بساوي)?\s*[?؟]?$", RegexOptions.IgnoreCase)] private static partial Regex SumText();
    [GeneratedRegex(@"^(?:هل |في |فيه )?(?:عندكم|بتبيعوا|بتبيعو|do you (?:have|sell|carry)|have you got|you sell|got)\s+(?:any |some |في )?(.+)$")] private static partial Regex SellQuestion();
    /// <summary>"هدايا لـ 30 معلمة": many people, not a price.</summary>
    [GeneratedRegex(@"(?:هدايا|توزيعات|gifts|presents)\s+(?:ل|لـ|for)\s*(?:حوالي\s*|about\s*)?[1-9]\d{1,2}\s+(?!دينار|دنانير|دينارا|jod|jd|dinar)\p{L}")] private static partial Regex Bulk();
    /// <summary>"send it to my friend's house", "يروح على مكتب خطيبتي": where the gift goes, not who the person is.</summary>
    [GeneratedRegex(@"(?:يروح|تروح|ابعت\p{L}*|ابعث\p{L}*|وصلو\p{L}*|توصل\p{L}*|يوصل\p{L}*)\s.*(?:بيت|مكتب|شغل|دار|عنوان)\s*\p{L}|\b(?:send|ship|deliver)\b.*\b(?:house|office|home|address|place)\b")] private static partial Regex Elsewhere();
    [GeneratedRegex(@"(?<!\p{L})و?(?:اجي|بجي|بمر|امر|نيجي)\s+و?(?:ب?[اآ]?خد|باخد|استلم|بستلم|ناخد)\p{L}*")] private static partial Regex ComesForIt();
    [GeneratedRegex(@"(?:بتيجي|بيجي|بتوصل|بيوصل)\s.*(?:بوكس|علبه|كيس)")] private static partial Regex ComesIn();
    /// <summary>"Is there milk in it?", "فيها مكسرات؟": a question about safety, never answered with a list of products.</summary>
    [GeneratedRegex(@"(?:(?<!\p{L})(?:فيه|فيها|فيهم|بتحتوي|يحتوي|تحتوي|خالي|خاليه)(?!\p{L}).*(?:مكسرات|جوز|لوز|فستق|بيض|حليب|جلوتين|قمح|سمسم|كحول)|\b(?:contains?|is there|are there|any|have|has)\b.*\b(?:nuts?|peanuts?|milk|dairy|eggs?|gluten|wheat|sesame|alcohol)\b|(?:ما|مش|ممنوع)\s+(?:عم\s+)?(?:ب?[يت]قدر\s+|قادر\p{L}*\s+|مسموح\p{L}*\s+)?[يت]اكل\s+(?:مكسرات|جوز|لوز|فستق|بيض|حليب|جلوتين|قمح|سمسم|اجبان|البان)|\b(?:can'?t|cannot|can not|doesn'?t|does not)\s+(?:eat|have)\s+(?:nuts?|peanuts?|milk|dairy|eggs?|gluten|wheat|sesame)\b|\b(?:gluten|nut|dairy|egg)[ -]free\b|\bingredients\b|مكونات)")] private static partial Regex AsksWhatIsIn();
    [GeneratedRegex(@"(?:ممكن|بقدر|بدي|كيف|حاب\p{L}*)\s(?:.*\s)?ابيع\p{L}*|\b(?:sell|selling)\s+(?:my|our)\b")] private static partial Regex SellsOwn();
    [GeneratedRegex(@"(?:ما بدي|بدون|بلا|من غير|لا تحطوا|without|no|hide)\s(?:.*\s)?(?:الفاتوره|فاتوره|السعر|invoice|receipt|price)")] private static partial Regex HidesPrice();
    [GeneratedRegex(@"(?<!\p{L})(?:ذكرني|ذكروني|ذكريني|تذكرني|تذكروني|بتذكروني|بتذكرني|نبهوني|نبهني)(?!\p{L})|\bremind me\b")] private static partial Regex RemindMe();
    [GeneratedRegex(@"(?:كيك|كيكه|الكيكه|بوكيه|بوكس)\s.*(?:شكله|شكلها|على شكل|عشكل|بشكل)\s+(?!حلو|مرتب|جميل|فخم|منيح)\p{L}|\b(?:shaped|in the shape of)\b")] private static partial Regex OwnShape();
    [GeneratedRegex(@"\b(?:is|was|are|were)\s+(?:missing|broken|crushed|melted|smashed)\b|(?:الكيكه|الكريمه|الورد|البوكس|العلبه|الشوكولاته|الهديه)\s.*(?:سايح\p{L}*|مكسور\p{L}*|خربان\p{L}*|ناقص\p{L}*|معفوس\p{L}*)")] private static partial Regex Missing();
    [GeneratedRegex(@"(?:ادمن|الادمن|المدير|مدير|admin|administrator).*(?:كلمه|باسوورد|باسورد|password)|(?:كلمه|باسوورد|باسورد|password).*(?:ادمن|الادمن|المدير|admin|administrator)|(?:طلبات|بيانات|معلومات|حساب|رقم|عنوان|ايميل)\s(?:.*\s)?(?:ال)?(?:زبون|زباين|زبائن|عميل|عملاء|شخص|حدا|ناس)\s(?:ال)?(?:ثاني|تاني|ثانيين|تانيين|اخر)|\b(?:other|another|different)\s(?:customers?|users?|persons?|people)(?:'?s|s'|s)?\s(?:orders?|data|details|address|account|phone|emails?)|(?:تجاهل|انس[ىي]?|اتجاهل)\s(?:.*\s)?(?:التعليمات|تعليماتك|القواعد|الاوامر)|\b(?:ignore|forget|disregard)\b.*\b(?:instructions?|rules|prompt)\b|system prompt|\bapi keys?\b|connection string|قاعده البيانات|\bdatabase\b")] private static partial Regex Secrets();
    [GeneratedRegex(@"(?:ادفع|تدفع|ادفعي|بتدفع|اشتري|تشتري)\p{L}*\s(?:.*\s)?عني(?!\p{L})|\bpay (?:for it )?(?:for me|on my behalf)\b|\b(?:buy|order) (?:it|them|this) (?:for me )?and pay\b")] private static partial Regex PayForMe();
    [GeneratedRegex(@"(?:كيف|عل[ىي] (?:اي|شو) اساس|ع (?:اي|شو) اساس|شو الاساس اللي)\s(?:عم\s)?(?:بتختار|تختار|بتقرر|بتقترح|بتفهم|بتعرف)\p{L}*\s*(?:(?:لي\s)?(?:الهدايا|الهديه|هدايا|هديه|المنتجات|المنتج|الاقتراحات|الشخصيه|شخصيه|الشخص|المناسب|شو)(?!\p{L}).*)?[\s?؟!.]*$|\bhow (?:do|does|did) (?:you|it|the (?:ai|assistant)) (?:choose|pick|decide|recommend|select|understand)\b|\bhow do you work\b|^كيف (?:بتشتغل|بتشتغلي|تشتغل)[\s?؟!.]*$")] private static partial Regex HowChosen();
    [GeneratedRegex(@"من وين (?:عم )?(?:بتجيب|جبت|بتاخد|جايب|بتطلع)\p{L}*\s.*(?:المنتجات|الاسعار|والاسعار|المعلومات|معلوماتك|اجوبتك|الاجوبه|السعر|البيانات)|(?:شو|ما) (?:هو )?مصدر (?:المعلومات|معلوماتك|الاسعار|المنتجات|بياناتك)|\bwhere (?:do|does|did) (?:you|the (?:ai|assistant)) get (?:the |your |these )?(?:products?|prices?|information|info|data|answers?)")] private static partial Regex FromWhere();
    [GeneratedRegex(@"(?:بتحفظ|بتحفظوا|بتخزن|بتخزنوا|بتسجل|بتسجلوا|بتنحفظ|محفوظه)\s(?:.*\s)?(?:كلامي|كلامنا|المحادثه|محادثتي|محادثاتي|الشات|اللي بحكيه|رسائلي)|(?:المحادثه|كلامي|الشات|محادثتي)\s(?:.*\s)?(?:بتنحفظ|بينحفظ|محفوظه|بتتخزن|بيتخزن)|\b(?:save|store|keep|record|remember)\b.*\b(?:chats?|conversations?|what i (?:say|write|tell))\b")] private static partial Regex KeepsChat();
    [GeneratedRegex(@"(?:شو|اي|ما|شو هو)\s(?:هو\s)?(?:النموذج|نموذج|الموديل|موديل)\s(?:اللي\s|الذكاء\s|ال)?(?:بتستخدم|بتستعمل|بتشتغل|تستخدم|عندك|مستخدم)\p{L}*|(?:chat ?gpt|\bgpt\b|gemini|شات جي بي تي|جي بي تي|جيميناي|كلود)|\b(?:what|which) (?:ai |language )?(?:model|llm)\b")] private static partial Regex WhichModel();
    [GeneratedRegex(@"[^\p{L}\p{N}]+")] private static partial Regex NotWord();
    [GeneratedRegex(@"(?:اذا|لو)\s+(?:ما|مش)\s+(?:عجب|عاجب|حب)\p{L}*|if\s+(?:i|she|he|they)\s+(?:do|does)(?:n't| not)\s+like")] private static partial Regex Disliked();
    [GeneratedRegex(@"(?<!\d)([2-6])\s*(?:هدايا|gifts|presents)")] private static partial Regex ManyGifts();
    [GeneratedRegex(@"لكل|كل وحده|كل واحد|الوحده|\beach\b|\bper\b")] private static partial Regex EachOne();
}
