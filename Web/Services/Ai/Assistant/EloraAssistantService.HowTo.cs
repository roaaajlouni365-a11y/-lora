using System.Globalization;
using System.Text.RegularExpressions;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Ai.Tools;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Ai.Assistant;

/// <summary>Questions with a changing part ("what do I write on the card for my sister's graduation?", "a cupcake box under 20 JOD in Salt"):
/// the occasion, product, city or amount is read from the message; products, services, shops, ratings and prices come from the database, and
/// advice (card texts, colours, how to split a budget) is written here. The language model is not used.</summary>
public sealed partial class EloraAssistantService
{
    // ---------- what the question is about ----------

    /// <param name="Name">"التخرج", used in sentences.</param>
    /// <param name="Card">Texts for the card; {a|b} is the word for a man | for a woman.</param>
    /// <param name="Fits">Words in a product's own text that belong to this occasion.</param>
    /// <param name="Cake">A cake suits it better than a box.</param>
    sealed record Moment(string Key, Regex Said, string Name, string En, string[] Card, string CardEn, string Colors, string ColorsEn, string? Fits = null, bool Cake = true);
    static Moment M(string key, string said, string name, string en, string[] card, string cardEn, string colors, string colorsEn, string? fits = null, bool cake = true) => new(key, new(said, RegexOptions.CultureInvariant), name, en, card, cardEn, colors, colorsEn, fits, cake);

    /// <summary>The more specific first: "first birthday" before "birthday", "opening a clinic" before "opening".</summary>
    static readonly Moment[] Moments =
    [
        M("book", "كتاب ل|اول كتاب|صدور (?:ال)?كتاب|first book|book launch", "صدور الكتاب", "the new book", ["مبروك كتاب{ك|ك} الأول! كنا نعرف إنه هالكلام الحلو لازم الكل يقرأه.", "من أول سطر لآخر صفحة، إحنا فخورين في{ك|كي}. وعقبال الكتاب الثاني!", "حجزت أول نسخة موقّعة، ما في مجال للنقاش!"], "Congratulations on your first book! Save me a signed copy.", "عاجي وكحلي مع لمسة ذهبية", "ivory and navy with a touch of gold", cake: false),
        M("thesis", "ماجستير|دكتوراه|مناقشه|thesis|master", "المناقشة", "the thesis defence", ["مبروك الماجستير! تعب السهر طلع بأحلى نتيجة.", "رفعت{|ي} راسنا، والقادم أحلى إن شاء الله.", "خلص وقت المراجع، وبلّش وقت الاحتفال!"], "Congratulations on your degree! All those late nights paid off.", "كحلي وذهبي مع أبيض", "navy and gold with white", "graduat"),
        M("driving", "سواقه|رخصه|driving", "رخصة السواقة", "the driving licence", ["مبروك الرخصة! الله يحمي{ك|كي} بكل طريق.", "نجح{ت|تي} بالسواقة، وهسا دور{ك|ك} توصّل{نا|ينا}!", "سوق{|ي} على مهل{ك|ك}، والفرحة واصلة قبل{ك|ك}."], "Congratulations on your licence! Drive safely, and the next ride is on you.", "أحمر وأسود مع أبيض", "red and black with white"),
        M("tawjihi", "توجيهي|tawjihi", "نجاح التوجيهي", "the Tawjihi success", ["ألف مبروك التوجيهي! تعب{ك|ك} ما راح عالفاضي.", "رفعت{|ي} راس العيلة كلها. عقبال شهادة الجامعة!", "خلص التوجيهي، هسا نام{|ي} قد ما بد{ك|ك}!"], "Congratulations on Tawjihi! Your hard work paid off.", "أزرق ملكي وذهبي", "royal blue and gold", "graduat"),
        M("kindergarten", "تخرج روضه|kindergarten", "تخرج الروضة", "the kindergarten graduation", ["مبروك يا بطل{|ة}! أول شهادة وعقبال الجامعة.", "كبرنا وصرنا بالمدرسة! إحنا فخورين في{ك|كي} كثير.", "لأحلى خرّيج{|ة} بالدنيا كلها."], "Congratulations, little graduate! First certificate of many.", "أصفر وسماوي وأبيض", "yellow, sky blue and white", "graduat"),
        M("graduation", "تخرج|تخرجت|graduat", "التخرج", "the graduation", ["ألف مبروك التخرج! تعب السنين اليوم صار فرحة.", "كنا متأكدين إن{ك|ك} قد{ها|ها}، ومن نجاح لنجاح يا رب.", "رفعت{|ي} راسنا اليوم، والقادم أحلى."], "Congratulations, graduate! We always knew you could do it.", "كحلي وذهبي مع أبيض", "navy and gold with white", "graduat"),
        M("salary", "اول راتب|first salary", "أول راتب", "the first salary", ["مبروك أول راتب! والعزومة علي{ك|كي} طبعًا.", "الله يبارك ل{ك|ك} برزق{ك|ك} ويزيد{ك|ك}.", "أول راتب من تعب{ك|ك}، وأول خطوة لأحلام{ك|ك}."], "Congratulations on your first salary! Dinner is on you.", "أخضر زمردي وذهبي", "emerald and gold"),
        M("job", "تثبيت|وظيفه|شغل جديد|new job", "الشغل", "the job", ["مبروك التثبيت! تستاهل{|ي} كل خير وأكثر.", "الشغل صار أحلى ب{ك|كي}، وعقبال الترقية.", "تعب{ك|ك} بان، والكل شهد إن{ك|ك} قد{ها|ها}."], "Congratulations on the job! You earned it.", "كحلي وبيج", "navy and beige"),
        M("promotion", "ترقيه|ترقى|ترقت|promot", "الترقية", "the promotion", ["ألف مبروك الترقية! المنصب كبر في{ك|كي} مش العكس.", "تعب{ك|ك} وإخلاص{ك|ك} وصّلو{ك|كي}. إحنا فخورين في{ك|كي}.", "من نجاح لنجاح، والله يوفق{ك|ك} دايمًا."], "Congratulations on the promotion! Nobody deserves it more.", "كحلي وذهبي", "navy and gold"),
        M("retirement", "تقاعد|retire", "التقاعد", "the retirement", ["شكرًا على كل سنة عطيت{|ي} فيها من قلب{ك|ك}. هسا إجا وقت{ك|ك}.", "فضل{ك|ك} علينا ما بينتسى. تقاعد سعيد ومليان راحة.", "خلص الدوام، وبلّشت الصباحيات الهادية مع القهوة."], "Thank you for every year you gave. Enjoy the time that is yours now.", "بيج وأخضر زيتوني مع أبيض", "beige and olive with white"),
        M("clinic", "افتتاح عياده|عياده|clinic", "افتتاح العيادة", "the clinic opening", ["مبروك العيادة يا دكتور{|ة}! الله يجعلها باب خير وشفا.", "من أول محاضرة لليوم، تعب{ك|ك} صار اسم على باب.", "الله يجعل الشفا على إيد{ك|ك} دايمًا."], "Congratulations on the clinic, doctor! May it bring healing to many.", "أبيض وأخضر نعناعي مع فضي", "white and mint with silver", cake: false),
        M("launch", "اطلاق منتج|اطلاق|product launch", "إطلاق المنتج", "the product launch", ["مبروك الإطلاق! الفكرة صارت حقيقة.", "من فكرة على ورقة لمنتج بين إيدينا. فخورين فيكم.", "بداية قوية، والنجاح جاي أكبر."], "Congratulations on the launch! The idea is real now.", "ألوان الشعار مع أبيض ورمادي", "the logo's colours with white and grey", cake: false),
        M("opening", "افتتاح|محل جديد|opening", "الافتتاح", "the opening", ["مبروك المحل! الله يرزق{ك|ك} من أوسع أبوابه.", "حلم وتعب وصار حقيقة. بالتوفيق يا رب.", "أول زبون عند{ك|ك} أنا، والخصم علي{ك|كي}!"], "Congratulations on the opening! May business be wonderful.", "ذهبي وأخضر غامق مع أبيض", "gold and deep green with white", cake: false),
        M("studies", "سفر .*(?:دراسه|يدرس|تدرس)|مسافر|study abroad", "السفر للدراسة", "leaving to study", ["بالتوفيق بدراست{ك|ك}! المسافة ما بتغيّر مكان{ك|ك} عنا.", "ارجع{|ي} لنا بالشهادة وبقصص كثير نضحك عليها.", "كل ما تشتاق{|ي} افتح{|ي} هالكرت، إحنا معا{ك|كي}."], "Good luck with your studies! Distance changes nothing between us.", "أزرق سماوي وبيج", "sky blue and beige", cake: false),
        M("umrah", "عمره|العمره|الحج|umrah|hajj", "العودة من العمرة", "the return from Umrah", ["عمرة مقبولة وذنب مغفور إن شاء الله.", "الحمد لله على السلامة، نوّر{ت|تي} البيت ب{رجعتك|رجعتك}.", "تقبّل الله من{ك|ك}، وعقبال الزيارة الجاي سوا."], "May your Umrah be accepted. Welcome home.", "أبيض وأخضر مع ذهبي", "white and green with gold", "date", false),
        M("back", "رجعه .*سفر|رجع\\p{L}* من السفر|رجوع .*سفر|welcome home", "الرجعة من السفر", "coming home", ["الحمد لله على السلامة! نوّر{ت|تي} البلد.", "اشتقنال{ك|ك} قد الدنيا، والقعدة من دون{ك|ك} ما إلها طعم.", "خلص السفر، وهسا دور الحكي والقهوة."], "Welcome home! We missed you so much.", "وردي هادي وأبيض", "soft pink and white"),
        M("farewell", "وداع|farewell", "الوداع", "the farewell", ["رح نشتاقل{ك|ك} كثير. مكان{ك|ك} محفوظ دايمًا.", "مش وداع، هاد «لقاء قريب».", "شكرًا على كل يوم حلو معا{ك|كي}. بالتوفيق!"], "This isn't goodbye, only see you soon.", "أزرق غامق وخوخي", "deep blue and peach"),
        M("home", "بيت جديد|لبيت|housewarming|new home|new house", "البيت الجديد", "the new home", ["مبروك البيت الجديد! الله يملاه فرح وراحة بال.", "عتبة خير وسعادة إن شاء الله.", "البيت حلو بأهله. مبروك، وبانتظار العزومة!"], "Congratulations on the new home! May it be full of joy.", "بيج وأخضر زيتوني", "beige and olive green", "vase|candle", false),
        M("baby", "ولاده|مولود|بيبي|خلفت|baby|newborn", "المولود الجديد", "the new baby", ["الحمد لله على السلامة، ويتربى بعزكم ودلالكم.", "نوّرت الدنيا بأصغر فرد بالعيلة. ألف مبروك!", "مبروك ما أجاكم، والله يحفظه ويخليلكم إياه."], "Congratulations! Welcome to the littlest member of the family.", "أبيض مع زهري أو سماوي فاتح", "white with pale pink or sky blue", "teddy|baby", false),
        M("first", "(?:عيد )?ميلاد .*(?:الاول|اول)|first birthday", "عيد الميلاد الأول", "the first birthday", ["أول سنة من أحلى عمر! كل عام وإنت{|ي} نور بيتنا.", "سنة وحدة، وغيّرت{|ي} حياتنا للأحلى.", "كبرنا سنة! عقبال المية يا روح ماما وبابا."], "Happy first birthday! One year of pure joy.", "زهري فاتح وأبيض وذهبي", "pale pink, white and gold", "first birthday|teddy"),
        M("kids", "ميلاد (?:ال)?اطفال|kids birthday", "عيد ميلاد الأطفال", "a kids' birthday", ["كل عام وإنت{|ي} بطل{|ة} الحفلة!", "سنة جديدة ومليانة لعب وضحك.", "عقبال المية يا حلو{|ة}!"], "Happy birthday, superstar!", "أصفر وتركوازي وبرتقالي فاتح", "yellow, turquoise and light orange", "birthday|stitch|teddy"),
        M("birthday", "ميلاد|birthday", "عيد الميلاد", "the birthday", ["كل عام وإنت{|ي} بخير، وعقبال العمر كله بصحة وفرح.", "الدنيا أحلى بوجود{ك|ك}. كل سنة وإنت{|ي} سالم{|ة}.", "سنة جديدة إلها طعم أحلى لأن{ك|ك} فيها."], "Happy birthday! The world is nicer with you in it.", "وردي وذهبي مع أبيض", "pink and gold with white", "birthday"),
        M("anniversary", "عيد زواج|ذكرى زواج|ذكري زواج|anniversary", "ذكرى الزواج", "the anniversary", ["كل سنة وحبكم أكبر، والله يديمكم لبعض.", "بيتنا حلو لأنكم سوا. عيد زواج سعيد!", "من أول يوم لليوم، إنتو أحلى قصة بنعرفها."], "Happy anniversary! Here's to many more years together.", "عنابي وعاجي مع ذهبي", "burgundy and ivory with gold", "red rose|romantic|anniversary"),
        M("mother", "عيد (?:ال)?ام|mother s day|mothers day", "عيد الأم", "Mother's Day", ["كل عام وإنتِ الخير كله. الله يخليلنا إياكِ.", "شكرًا على حنيتك اللي ما إلها آخر.", "إلك من القلب: ورد قد ما تعبتي، وحب أكثر."], "Happy Mother's Day! Thank you for all your love.", "وردي هادي وأبيض", "soft pink and white", "mother"),
        M("henna", "حنه|حنا(?!ن)|henna", "الحنة", "the henna night", ["حنّا العروس وعقبال ليلة العمر!", "الليلة ليلتك يا عروس، والفرحة فرحتنا.", "ألف مبروك، والله يتمم على خير."], "Happy henna night, bride-to-be!", "أحمر عنابي وأخضر زيتي مع ذهبي", "deep red and dark green with gold"),
        M("wedding", "زفاف|عرس|wedding", "الزفاف", "the wedding", ["ألف مبروك! الله يجمع بينكم بخير وفرح.", "أحلى عروسين، والدنيا كلها فرحانة فيكم.", "من اليوم الحكاية صارت سوا. مبروك من القلب!"], "Congratulations! Wishing you both a lifetime of happiness.", "أبيض وعاجي مع أخضر أوكالبتوس", "white and ivory with eucalyptus green", "wedding|romantic"),
        M("engagement", "خطوبه|خطبه|خطبت|عقد قران|كتب كتاب|engag", "الخطوبة", "the engagement", ["ألف مبروك الخطوبة! الله يتمم على خير.", "لايقين لبعض من زمان، وأخيرًا صارت رسمي!", "عقبال الفرحة الكبيرة، وكل أيامكم حب."], "Congratulations on your engagement!", "وردي مغبر وعاجي مع ذهبي", "dusty pink and ivory with gold", "romantic|engag"),
        M("win", "فوز|بطوله|كاس |champion|winning", "الفوز", "the win", ["مبروك يا بطل{|ة}! الذهب بلبق ل{ك|ك}.", "تعب التمرين صار ميدالية. فخورين في{ك|كي}!", "كنا نشجع{ك|ك} من قلبنا، والقادم بطولات أكثر."], "Congratulations, champion! All that training paid off.", "ذهبي وأسود مع أبيض", "gold and black with white"),
        M("success", "نجاح|نجح|success", "النجاح", "the success", ["ألف مبروك النجاح! تستاهل{|ي} كل خير.", "تعبت{|ي} ونجحت{|ي}، والفرحة إلنا كلنا.", "من نجاح لنجاح إن شاء الله."], "Congratulations! You earned every bit of it.", "أزرق ملكي وذهبي", "royal blue and gold"),
        M("tribute", "تكريم|tribute|award", "التكريم", "the award ceremony", ["شكرًا على عطائ{ك|ك}، والتكريم أقل من حق{ك|ك}.", "بصمت{ك|ك} واضحة، وإحنا ممتنين إل{ك|ك}.", "تقدير بسيط لجهد كبير."], "Thank you for everything you have given.", "كحلي وذهبي", "navy and gold", cake: false),
        M("yearend", "نهايه السنه|end of year", "نهاية السنة", "the end-of-year party", ["سنة حلوة خلصت، والجاي أحلى سوا.", "شكرًا لكل حدا تعب معنا هالسنة.", "نجحنا سوا، وبنحتفل سوا!"], "What a year! Here's to the next one.", "فضي وأزرق غامق", "silver and dark blue"),
        M("ramadan", "افطار|رمضان|ramadan|iftar", "الإفطار الرمضاني", "the iftar", ["رمضان كريم، وكل عام وإنتو بخير.", "لمّتنا عالإفطار أحلى من كل الأطباق.", "تقبّل الله طاعتكم."], "Ramadan Kareem to you and your family.", "أزرق ليلي وذهبي مع فوانيس نحاسية", "night blue and gold with brass lanterns", "ramadan|date", false),
        M("eid", "عيد", "العيد", "Eid", ["كل عام وإنتو بخير، وعيدكم مبارك.", "العيد أحلى بلمّتكم.", "ينعاد عليكم بالصحة والفرح."], "Eid Mubarak to you and your family.", "أخضر زيتي وذهبي مع أبيض", "olive green and gold with white", "date|eid", false),
        M("costume", "تنكريه|costume", "الحفلة التنكرية", "the costume party", ["الليلة ممنوع الجد، ومسموح الجنون!", "أحلى شخصية بالحفلة إنت{|ي}.", "كل واحد بشخصية، والضحكة وحدة."], "Tonight, be anyone you like!", "بنفسجي وبرتقالي مع أسود", "purple and orange with black"),
        M("surprise", "مفاجاه|مفاجاة|surprise", "المفاجأة", "the surprise", ["مفاجأة! شفنا وجه{ك|ك} وهاد بكفينا.", "كل هاللمة عشان{ك|ك}.", "تخبينا كثير، بس إن{ت|تي} بتستاهل{|ي}."], "Surprise! All of this is for you.", "خوخي وذهبي مع أبيض", "peach and gold with white"),
        M("family", "لقاء عائلي|لمه|جمعه عائليه|family gathering", "اللقاء العائلي", "the family gathering", ["أحلى لمّة وأحلى ناس. الله يديمها.", "العيلة أول وآخر إشي حلو.", "عقبال ما نجتمع دايمًا بالأفراح."], "Nothing beats having everyone together.", "بيج وأخضر مع خشبي", "beige and green with wood"),
    ];
    static Moment? MomentOf(string f) => Moments.FirstOrDefault(m => m.Said.IsMatch(f));

    /// <param name="Found">The product's own English text that proves it is this product.</param>
    /// <param name="Words">What to type in the search box: most products are named in English.</param>
    sealed record Item(Regex Said, string Name, string En, string? Category, Regex Found, string Words);
    static Item I(string said, string name, string en, string? category, string found, string words) => new(new(said, RegexOptions.CultureInvariant), name, en, category, new(found, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant), words);
    static readonly Item[] Items =
    [
        I("تشيز ?كيك|cheesecake", "تشيز كيك", "cheesecake", "Cakes", "cheese ?cake", "cheesecake|cake"),
        I("كب ?كيك|cup ?cake", "كب كيك", "cupcakes", "Cakes", "cup ?cake", "cupcake|cups"),
        I("ميني كيك|mini cake", "ميني كيك", "mini cakes", "Cakes", @"\bmini", "mini|cake"),
        I("بطابقين|طابقين|two tier", "كيكة بطابقين", "a two-tier cake", "Cakes", @"\btier", "layer|cake"),
        I("كيكه (?:ال)?تخرج|graduation cake", "كيكة تخرج", "a graduation cake", "Cakes", "graduat", "graduation|cake"),
        I("ورد و ?(?:ال)?شوكولا\\p{L}*|flowers and chocolate", "بوكس ورد وشوكولاتة", "a flowers and chocolate box", null, "^(?!.*(?:candle|cake)).*(?:(?:rose|flower).*chocolate|chocolate.*(?:roses|bouquet))", "rose|chocolate"),
        I("كيك\\p{L}* (?:ال)?شوكولا|chocolate cake", "كيكة شوكولاتة", "chocolate cake", "Cakes", "chocolate|mocha|oreo", "chocolate cake"),
        I("ترافل|truffle", "علبة ترافل", "truffles", "Chocolate", "truffle", "truffles"),
        I("تمر|dates box|stuffed dates", "تمر محشي", "stuffed dates", "Chocolate", @"\bdates\b", "dates"),
        I("صينيه|صواني|chocolate tray|platter", "صينية شوكولاتة", "a chocolate tray", "Chocolate", "platter|tray", "platter"),
        I("توزيعات|favou?rs", "توزيعات", "party favours", null, "favou?r|giveaway", "favors|gift box"),
        I("محفور|حفر|engrav", "هدية محفور عليها اسم", "an engraved gift", null, "engrav|personali[sz]ed", "engraved|personalized"),
        I("سله هدايا|سلال|gift basket|hamper", "سلة هدايا", "a gift basket", "Gifts", "basket|hamper", "basket|gift box"),
        I("دوار الشمس|عباد الشمس|sunflower", "باقة دوار الشمس", "sunflowers", "Flowers", "sunflower", "sunflower|bouquet"),
        I("توليب|tulip", "باقة توليب", "tulips", "Flowers", "tulip", "tulip|bouquet"),
        I("مجفف|dried flower", "ورد مجفف", "dried flowers", "Flowers", "dried", "dried flowers|vase"),
        I("جوري|ورد احمر|red rose", "جوري أحمر", "red roses", "Flowers", "red rose", "red rose"),
        I("فازه|فازا|vase", "ورد بفازة", "flowers in a vase", "Flowers", "vase", "vase"),
        I("(?:بوكس|علبه|بوكسات) (?:ال)?شوكولا|chocolate box", "بوكس شوكولاتة", "a chocolate box", "Chocolate", "chocolate|truffle", "chocolate box"),
        I("بوكس هدايا|صندوق هدايا|gift box", "بوكس هدايا", "a gift box", "Gifts", "box", "gift box"),
        I("شوكولا|chocolate", "شوكولاتة", "chocolate", "Chocolate", ".", "chocolate"),
        I("كيك|كعك|تورته|cake", "كيك", "cake", "Cakes", ".", "cake"),
        I("ورد|بوكيه|زهور|flower|bouquet", "ورد", "flowers", "Flowers", ".", "flowers|rose"),
    ];
    static Item? ItemOf(string f) => Items.FirstOrDefault(i => i.Said.IsMatch(f));

    static readonly (string Said, string Ar, string En)[] Cities =
    [
        ("عمان|amman", "عمّان", "Amman"), ("اربد|irbid", "إربد", "Irbid"), ("زرقاء|زرقا|zarqa", "الزرقاء", "Zarqa"), ("السلط|salt", "السلط", "Salt"), ("مادبا|madaba", "مادبا", "Madaba"), ("عقبه|aqaba", "العقبة", "Aqaba"),
        ("جرش|jerash", "جرش", "Jerash"), ("عجلون|ajloun", "عجلون", "Ajloun"), ("كرك|karak", "الكرك", "Karak"), ("معان|maan", "معان", "Maan"), ("طفيله|tafila", "الطفيلة", "Tafila"), ("مفرق|mafraq", "المفرق", "Mafraq"),
    ];
    static (string Ar, string En)? CityOf(string f) => Cities.Where(c => Regex.IsMatch(f, $@"(?<!\p{{L}})(?:ال|بال|لل|ل|ب|و)?(?:{c.Said})(?!\p{{L}})")).Select(c => ((string, string)?)(c.Ar, c.En)).FirstOrDefault();
    /// <summary>What to know about delivery to this city: checkout lists three cities, the rest is "Other".</summary>
    static string CityNote((string Ar, string En)? city, bool ar) => city is not { } c ? "" : c.En is "Amman" or "Irbid" or "Zarqa"
        ? ar ? $"التوصيل على {c.Ar} بـ {OrderService.DeliveryFee:0.##} دنانير." : $"Delivery to {c.En} is {OrderService.DeliveryFee:0.##} JOD."
        : ar ? $"{c.Ar}: بصفحة إتمام الطلب اختار «أخرى» واكتب العنوان كامل، واسأل المتجر قبل الطلب إذا بوصّل لهناك. الرسوم {OrderService.DeliveryFee:0.##} دنانير." : $"For {c.En}, choose Other at checkout, write the full address, and ask the shop first whether it delivers there. The fee is {OrderService.DeliveryFee:0.##} JOD.";

    static decimal? Amount(string f) => AmountText().Match(f) is { Success: true } m && decimal.TryParse(m.Groups[1].Value, NumberStyles.Number, CultureInfo.InvariantCulture, out var v) && v > 0 ? v : null;
    static string ForGender(string text, char gender) => Either().Replace(text, m => m.Groups[gender == 'f' ? 2 : 1].Value);
    static string N(decimal v) => v.ToString("0.##", CultureInfo.InvariantCulture);

    // ---------- products ----------

    /// <summary>A Ramadan tray or a birthday cake is not offered for another occasion, and a children's cake only for a child.</summary>
    static bool Belongs(Product p, Moment? m)
    {
        var name = p.Name.ToLowerInvariant();
        if (name.Contains("ramadan")) return m?.Key is "ramadan" or "eid" or "umrah";
        if (name.Contains("first birthday")) return m?.Key == "first";
        if (name.Contains("stitch")) return m?.Key is "first" or "kids" or "kindergarten";
        if (name.Contains("teddy")) return m?.Key is "first" or "kids" or "kindergarten" or "baby";
        return !name.Contains("birthday") || m?.Key is "birthday" or "kids" or "first" or "surprise";
    }
    static bool EmptyBox(Product p) => ArabicText.Fold(p.Description).Contains("for presenting", StringComparison.Ordinal);
    static decimal Price(Product p) => GiftRecommendationService.PurchasePrice(p);

    async Task<List<Product>> StockAsync(CancellationToken ct) => await db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants).Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile)
        .Where(GiftRecommendationService.EligiblePredicate).OrderBy(p => p.Id).ToListAsync(ct);
    /// <summary>The products that really are the one asked for, and the nearest of the same category.</summary>
    static (List<Product> Exact, List<Product> Near) Match(List<Product> stock, Item item, decimal? budget = null, Moment? m = null)
    {
        var fits = stock.Where(p => (budget == null || Price(p) <= budget) && (item.Category == null || p.Category.Name == item.Category) && !EmptyBox(p)).ToList();
        var exact = fits.Where(p => item.Found.IsMatch(item.Found.ToString() == "." ? "x" : p.Name + " " + p.Description)).OrderByDescending(p => item.Found.IsMatch(p.Name)).ThenBy(Price).ToList();
        var near = (item.Category == null ? fits.Where(p => p.Category.Name is "Gifts" or "Chocolate") : fits).Except(exact).Where(p => Belongs(p, m)).OrderBy(Price).ToList();
        return (exact, near);
    }
    /// <summary>One product of each category for the occasion, so the three choices really differ.</summary>
    static List<Product> For(List<Product> stock, Moment? m, decimal? budget, bool cheapest = false, Func<Product, bool>? only = null)
    {
        var fits = stock.Where(p => (budget == null || Price(p) <= budget) && Belongs(p, m) && !EmptyBox(p) && (only == null || only(p))).ToList();
        if (cheapest) return fits.OrderBy(Price).Take(3).ToList();
        bool Suits(Product p) => m?.Fits != null && Regex.IsMatch(p.Name + " " + p.Description, m.Fits, RegexOptions.IgnoreCase);
        // Without a budget the middle prices are offered, not the most expensive.
        var ordered = fits.OrderByDescending(Suits).ThenBy(p => budget == null ? Math.Abs(Price(p) - 30) : -Price(p)).ToList();
        string[] order = m is { Cake: false } ? ["Flowers", "Chocolate", "Gifts", "Cakes"] : ["Cakes", "Flowers", "Chocolate", "Gifts"];
        return ordered.GroupBy(p => p.Category.Name).OrderByDescending(g => Suits(g.First())).ThenBy(g => Array.IndexOf(order, g.Key) is var i && i < 0 ? 9 : i).Select(g => g.First()).Concat(ordered).Distinct().Take(3).ToList();
    }
    async Task<R> WithAsync(R r, IEnumerable<Product> products, string f, CancellationToken ct)
    {
        r.Cards = await CardsAsync(products.Take(3).Select(p => p.ClientId).ToList(), f, null, null, false, ct);
        if (r.Cards.Count > 0) { r.Kind = "products"; r.KeepContext = false; }
        return r;
    }

    static readonly (string Ar, string En, string Href) Studio = ("استوديو المناسبات", "Celebration Studio", "customer-ai-studio.html"), Coordinators = ("المنسّقين والخدمات", "Coordinators and services", "customer-coordinators.html"),
        Bookings = ("حجوزاتي", "My Bookings", "customer-bookings.html"), Cart = ("السلة", "Your cart", "customer-cart.html"), Package = ("ركّب باقتك", "Build a package", "customer-ready-packages.html"),
        Browse = ("تصفّح المنتجات", "Browse products", "customer-categories.html"), Help = ("مراسلة الدعم", "Message support", "customer-help.html");

    // ---------- the questions ----------

    /// <summary>Null when the message is not one of these questions; everything after it then answers as before.</summary>
    async Task<R?> HowToAsync(string text, string f, bool ar, CancellationToken ct)
    {
        var r = await HowToCoreAsync(text, f, ar, ct);
        // "لـالتخرج" is written "للتخرج", and "بـالتخرج" is "بالتخرج".
        if (r != null && ar) r.Reply = Joined().Replace(r.Reply.Replace("لـال", "لل", StringComparison.Ordinal), "$1$2");
        return r;
    }
    [GeneratedRegex(@"(?<!\p{L})([لب])ـ(\p{L})")] private static partial Regex Joined();
    /// <summary>The customer's own spelling of a part of the folded message.</summary>
    static string Raw(string text, string part)
    {
        var words = text.Split([' ', '،', ',', '؟', '?', '«', '»', '"', '.', '!'], StringSplitOptions.RemoveEmptyEntries); var count = part.Trim().Split(' ').Length;
        for (int i = 0; i + count <= words.Length; i++) if (ArabicText.Fold(string.Join(' ', words[i..(i + count)])) == part.Trim()) return string.Join(' ', words[i..(i + count)]);
        return part.Trim();
    }

    async Task<R?> HowToCoreAsync(string text, string f, bool ar, CancellationToken ct)
    {
        if (f.Length > 260) return null;
        var m = MomentOf(f);
        if (WhatToWrite().IsMatch(f) && m != null) return CardText(m, text, ar);
        if (StudioFor().IsMatch(f)) return StudioSteps(m, f, ar);
        if (Palette().IsMatch(f)) return Colors(m, f, ar);
        if (WrapColor().Match(f) is { Success: true } wrap) return WrapColors(m, wrap.Groups[1].Value, ar);
        if (AsksCoordinatorInfo().IsMatch(f)) return CoordinatorInfo(f, ar);
        if (PlaceMoved().IsMatch(f)) return Say(ar, "غالبًا مش لازم حجز جديد، لأن المدينة نفسها:\n• إذا الحجز «قيد الانتظار»: افتحه، غيّر المكان وأعد إرسال الطلب، والمنسق بيبعت عرض جديد.\n• إذا «مؤكد»: راسل المنسق من صفحة الحجز مع العنوان الجديد، وخليه يأكدلك كتابةً إنه السعر والوقت زي ما هم.\nإذا المنسق ما بقدر يوصل للمكان الجديد، وقتها بتلغي وبتحجز غيره.",
            "Usually no new booking is needed, because the city is the same:\n• Pending: open the booking, change the location and resend it; the coordinator sends a new offer.\n• Confirmed: message the coordinator from the booking with the new address, and have them confirm in writing that the price and time stay the same.\nIf they can't work at the new place, cancel and book someone else.", Bookings, ("المحادثات", "Conversations", "customer-coordinator-messages.html"));
        if (FreeBetween().IsMatch(f)) return Say(ar, "الموقع ما بيعرض كل المنسقين الفاضيين بساعة معيّنة مرة وحدة، بس بتعرفها هيك:\n1. افتح خدمة المنسق أو المصور واضغط «تحقق من التوفر».\n2. اختار اليوم من التقويم، وبيطلعلك الساعات الفاضية. اختار وقت يبدأ مع بداية موعدك.\n3. تأكد إن مدة الخدمة المكتوبة بتكفي لنهاية موعدك.\n4. ابعت الطلب؛ الموعد بينحجز لما يصير «مؤكد».",
            "The site doesn't list everyone who is free at one hour, but you can check like this:\n1. Open a coordinator's or photographer's service and press Check Availability.\n2. Choose the day to see the open times, and pick one that starts with your event.\n3. Check that the service's length covers your event.\n4. Send the request; the time is yours once it is Confirmed.", Coordinators);
        if (HideFromAfar().IsMatch(f)) return Say(ar, "بترتبها من مكانك هيك:\n1. بصفحة إتمام الطلب اكتب اسم وعنوان وتلفون المستلم.\n2. ادفع بالبطاقة إذا كانت مفعّلة، لأن الكاش بينطلب من المستلم وبيبين السعر.\n3. اكتب بملاحظات التوصيل: «هدية مفاجأة، بدون فاتورة أو سعر، والرجاء التواصل معي أنا قبل التوصيل» مع رقمك.\n4. راسل المتجر من صفحة المنتج واستنى يأكدلك، لأن إخفاء السعر بيتم من عنده.",
            "You can arrange it from where you are:\n1. At checkout enter the recipient's name, address and phone.\n2. Pay by card if it's enabled; cash is asked from the recipient and shows the price.\n3. In the delivery notes write: \"Surprise gift, no invoice or price, please contact me before delivery\" with your number.\n4. Message the shop from the product page and wait for a yes, because the shop is the one that leaves the price out.", Browse, Cart);
        if (Guests().Match(f) is { Success: true } guests && f.Contains("كيك", StringComparison.Ordinal) | f.Contains("cake", StringComparison.Ordinal) && HowBig().IsMatch(f)) return await CakeSizeAsync(int.Parse(guests.Groups[1].Value), m, f, ar, ct);
        if (Together().Match(f) is { Success: true } group && Amount(f) is { } each) return await TogetherAsync(group.Groups[1].Value, each, m, f, ar, ct);
        if (SplitGift().IsMatch(f) && Amount(f) is { } whole) return await SplitAsync(whole, m, f, ar, ct);
        if (SplitEvent().IsMatch(f) && Amount(f) is { } total) return EventBudget(total, m, ar);

        // ---- services ----
        if (ExperiencedIn().IsMatch(f)) return await CoordinatorForAsync(m, f, ar, ct);
        if (PackageWith().Match(f) is { Success: true } with) return await PartAsync(with.Groups[1].Value, true, text, f, ar, ct);
        if (BookPart().Match(f) is { Success: true } part) return await PartAsync(part.Groups[1].Value, false, text, f, ar, ct);

        // ---- products ----
        if (PackageTomorrow().IsMatch(f))
        {
            var tomorrow = Say(ar, $"ما بقدر أوعدك ببكرا، لأن كل متجر بحدد وقت تجهيزه، والموقع ما فيه موعد توصيل مضمون. وأسرع طريقة:\n1. اختار منتج متوفر من هدول، أو ركّب باقتك من متجر واحد.\n2. راسل المتجر قبل ما تدفع: «بلحق بكرا{(CityOf(f) is { } to ? $" على {to.Ar}" : "")}؟»\n3. اكتب التاريخ بملاحظات التوصيل.\n{CityNote(CityOf(f), true)}".TrimEnd(),
                $"I can't promise tomorrow: each shop sets its own preparation time and the site has no guaranteed delivery date. The fastest way:\n1. Choose one of these in-stock products, or build a package from a single shop.\n2. Before paying, ask the shop whether it can arrive tomorrow.\n3. Write the date in the delivery notes.\n{CityNote(CityOf(f), false)}".TrimEnd(), Package);
            return await WithAsync(tomorrow, For(await StockAsync(ct), m, null), f, ct);
        }
        if (TwoHours().IsMatch(f))
        {
            var soon = Say(ar, "ساعتين وقت ضيق، وما في توصيل مضمون بهالسرعة. جرّب هيك:\n1. اختار إشي جاهز بدون كتابة ولا تخصيص، مثل ورد أو شوكولاتة من هدول.\n2. راسل المتجر قبل ما تدفع، واسأله إذا بلحق خلال ساعتين.\n3. إذا ما بلحق: ابعت رسالة حلوة هسا، وخلي الهدية توصل بكرا كمفاجأة ثانية." + (m != null ? $"\nجملة جاهزة: «{ForGender(m.Card[0], GiftVoice.Of(text).Gender)}»" : ""),
                "Two hours is tight, and no delivery is guaranteed that fast. Try this:\n1. Choose something ready with no writing or customising, such as these flowers or chocolates.\n2. Ask the shop before paying whether it can make it.\n3. If it can't, send a lovely message now and let the gift arrive tomorrow as a second surprise." + (m != null ? $"\nA line to send: \"{m.CardEn}\"" : ""));
            return await WithAsync(soon, For(await StockAsync(ct), m, null, false, p => p.Category.Name is not "Cakes"), f, ct);
        }
        if (CakeOrBox().IsMatch(f)) return await CakeOrBoxAsync(m, f, ar, ct);
        if (Quoted().Match(text) is { Success: true } said && DescribesTaste().IsMatch(f)) return await TasteAsync(m, ArabicText.Fold(said.Groups[1].Value), said.Groups[1].Value, GiftVoice.Of(text), f, ar, ct);
        if (CheapestBut().IsMatch(f))
        {
            var no = GiftLexicon.Topics.FirstOrDefault(t => t.Category != null && GiftLexicon.Mentions(CheapestBut().Match(f).Groups[1].Value, t));
            var picks = For(await StockAsync(ct), m, null, true, p => p.Category.Name != no?.Category);
            if (picks.Count == 0) return null;
            return await WithAsync(Say(ar, $"أرخص خيار متوفر هسا{(no != null ? $" غير {(no.Key == "flowers" ? "الورد" : no.LabelAr)}" : "")}: «{Once(picks[0].Name)}» بـ {N(Price(picks[0]))} دينار، ومع التوصيل {N(Price(picks[0]) + OrderService.DeliveryFee)}.{(m != null ? $" وعشان يليق بـ{m.Name}، ضيف معه جملة حلوة من عندك." : "")}\nوهدول اللي بعده بالسعر:",
                $"The cheapest available right now{(no != null ? $" other than {no.Label.ToLowerInvariant()}" : "")} is {Once(picks[0].Name)} at {N(Price(picks[0]))} JOD, or {N(Price(picks[0]) + OrderService.DeliveryFee)} with delivery. The next cheapest:"), picks, f, ct);
        }
        if (WhoMakes().Match(f) is { Success: true } detail && !detail.Groups[1].Value.StartsWith("ورد", StringComparison.Ordinal)) return await PersonalAsync(m, WhoMakes().Match(f).Groups[1].Value.Trim(), text, f, ar, ct);
        if (SuitsMoment().IsMatch(f) && m != null && Amount(f) is { } max)
        {
            var picks = For(await StockAsync(ct), m, max);
            if (picks.Count == 0) return Say(ar, $"ما في هدية متوفرة بـ {N(max)} دينار أو أقل هسا. إذا بتقدر ترفع الميزانية شوي، احكيلي الرقم وبختارلك.", $"Nothing is available at {N(max)} JOD or less right now. If you can raise the budget a little, tell me the number and I'll choose.", Browse);
            var note = picks.Any(p => Price(p) + OrderService.DeliveryFee > max) ? ar ? $"\nانتبه: الأسعار بدون التوصيل ({OrderService.DeliveryFee:0.##} دنانير). إذا الميزانية شاملة التوصيل، احكيلي «تحت {N(max - OrderService.DeliveryFee)}»." : $"\nPrices don't include delivery ({OrderService.DeliveryFee:0.##} JOD). If your budget includes it, tell me \"under {N(max - OrderService.DeliveryFee)}\"." : "";
            return await WithAsync(Say(ar, $"لـ{m.Name}، هدول اللي بنصحك فيهم بـ {N(max)} دينار أو أقل، ومتوفرين هسا.{note}", $"For {m.En}, these are my picks at {N(max)} JOD or less, available now.{note}"), picks, f, ct);
        }
        if (ItemOf(f) is not { } item) return null;
        return await ItemQuestionAsync(item, m, text, f, ar, ct);
    }

    // ---------- one named product ----------

    async Task<R?> ItemQuestionAsync(Item item, Moment? m, string text, string f, bool ar, CancellationToken ct)
    {
        var search = SearchFails().IsMatch(f); var photos = BuyersPhotos().IsMatch(f); var top = TopShop().IsMatch(f); var other = InsteadOf().IsMatch(f); var pickup = PickupTime().IsMatch(f);
        var two = AtTwoShops().IsMatch(f); var bulk = BulkOffer().IsMatch(f); var details = DetailsOf().Match(f); var edit = EditOnSite().IsMatch(f); var under = InCityUnder().IsMatch(f) && CityOf(f) != null ? Amount(f) : null;
        if (!(search || photos || top || other || pickup || two || bulk || details.Success || edit || under != null)) return null;
        var stock = await StockAsync(ct);
        var (exact, near) = Match(stock, item, under, m);
        var show = exact.Count > 0 ? exact : near;
        // What is said when the shops have nothing by that name.
        var none = exact.Count > 0 ? "" : ar ? $"ما لقيت «{item.Name}» بالمتجر هسا" : $"I couldn't find {item.En} in the store right now";
        var closest = exact.Count > 0 || near.Count == 0 ? "" : ar ? "، وهدول الأقرب إله." : "; these are the closest.";
        string Lead(string arabic, string english) => ar ? arabic + (none.Length > 0 ? "\n" + none + (closest.Length > 0 ? closest : ".") : "") : english + (none.Length > 0 ? "\n" + none + (closest.Length > 0 ? closest : ".") : "");
        string Both(string arabic, string english) => Lead(arabic, english);

        if (search)
        {
            var words = item.Words.Split('|');
            var typed = string.Join(ar ? " أو " : " or ", words.Select(w => $"«{w}»"));
            var tip = Both($"أغلب المنتجات أسماؤها بالإنجليزي، فجرّب تكتب: {typed}. أو افتح القسم مباشرة ورتّبه حسب السعر.{(exact.Count > 0 ? "\nوأنا دوّرتلك، وهاي النتايج:" : "")}", $"Most products are named in English, so try: {typed}. Or open the category and sort by price.{(exact.Count > 0 ? "\nI searched for you:" : "")}");
            return await WithAsync(Say(ar, tip, tip, ("البحث", "Search", "customer-search-results.html"), Browse), show, f, ct);
        }
        if (photos)
        {
            var said = Both("صور الزباين مش معروضة بالموقع؛ التقييم نجوم وتعليق مكتوب. اللي بتقدر تعمله:\n• شوف صور المتجر والتقييمات بصفحة المنتج.\n• راسل المتجر من نفس الصفحة واطلب صور حقيقية لشغل سابق.", "Customers' photos aren't shown on the site; a review is stars and a written comment. You can:\n• See the shop's photos and the reviews on the product page.\n• Message the shop there and ask for real photos of past work.");
            return await WithAsync(Say(ar, said, said), show, f, ct);
        }
        if (top) return await TopShopAsync(item, exact, near, f, ar, ct);
        if (other)
        {
            near = near.Concat(exact.Count > 0 ? exact : []).ToList();
            var picks = exact.Count > 0 ? exact : near;
            var said = exact.Count > 0 ? ar ? $"«{item.Name}» متوفر هسا، فممكن ما تحتاج بديل. وإذا خلص المنتج اللي بدك ياه، هدول الأقرب من نفس القسم:" : $"{item.En} is available right now, so you may not need a substitute. If yours sells out, these are the closest in the same category:"
                : ar ? $"«{item.Name}» مش موجود هسا. {(item.Category == null ? "أقرب بديل" : "الأقرب من نفس القسم")} من المتوفر:" : $"{item.En} isn't available right now. The closest alternatives in stock:";
            if (picks.Count == 0) return Say(ar, "ما في إشي متوفر من نفس القسم هسا. احكيلي لمين الهدية وبختارلك من قسم ثاني.", "Nothing in that category is in stock now. Tell me who the gift is for and I'll choose from another.", Browse);
            return await WithAsync(Say(ar, said, said), picks, f, ct);
        }
        if (pickup)
        {
            var said = Both($"ما في استلام من المحل حاليًا؛ الطلب بيوصلك عالعنوان بـ {OrderService.DeliveryFee:0.##} دنانير. ومتى بيكون جاهز؟ هاد بحدده المتجر، وما في وقت ثابت بالموقع، فراسله من صفحة المنتج قبل ما تطلب واسأله عن أقرب موعد.", $"There is no pick-up right now; the order is delivered for {OrderService.DeliveryFee:0.##} JOD. The shop decides when it is ready and the site has no fixed time, so ask it from the product page before ordering.");
            return await WithAsync(Say(ar, said, said), show, f, ct);
        }
        if (two)
        {
            var city = CityOf(f); var fee = OrderService.DeliveryFee;
            var shops = exact.GroupBy(ProductLookup.Shop).Select(g => (Shop: g.Key, Best: g.MinBy(Price)!)).OrderBy(s => Price(s.Best)).Take(4).ToList();
            if (shops.Count < 2)
            {
                var said = Both($"رسوم التوصيل نفسها من أي محل: {fee:0.##} دنانير، فالفرق بيكون بسعر المنتج بس.{(shops.Count == 1 ? $"\nهسا «{item.Name}» لقيته عند متجر واحد بس: {shops[0].Shop}، من {N(Price(shops[0].Best))} دينار، ومع التوصيل {N(Price(shops[0].Best) + fee)}." : "")}\nإذا عندك المنتجين، اكتبلي أساميهم وبقارنهم.\n{CityNote(city, true).Replace($" الرسوم {fee:0.##} دنانير.", "")}".TrimEnd(),
                    $"Delivery costs the same from any shop, {fee:0.##} JOD, so only the product's price differs.{(shops.Count == 1 ? $"\nRight now only one shop has {item.En}: {shops[0].Shop}, from {N(Price(shops[0].Best))} JOD, or {N(Price(shops[0].Best) + fee)} with delivery." : "")}\nIf you have the two products, write their names and I'll compare them.\n{CityNote(city, false)}".TrimEnd());
                return await WithAsync(Say(ar, said, said), show, f, ct);
            }
            var lines = string.Join("\n", shops.Select(s => ar ? $"• {s.Shop}: «{Once(s.Best.Name)}» بـ {N(Price(s.Best))}، ومع التوصيل {N(Price(s.Best) + fee)} دينار." : $"• {s.Shop}: {Once(s.Best.Name)} at {N(Price(s.Best))}, or {N(Price(s.Best) + fee)} JOD with delivery."));
            return await WithAsync(Say(ar, $"هاي أرخص «{item.Name}» عند كل متجر:\n{lines}\nالأوفر: {shops[0].Shop}.\n{CityNote(city, true)}".TrimEnd(), $"The cheapest {item.En} at each shop:\n{lines}\nBest price: {shops[0].Shop}.\n{CityNote(city, false)}".TrimEnd()), shops.Select(s => s.Best), f, ct);
        }
        if (bulk)
        {
            var said = Both("ما في عرض معلن للكميات بالموقع حاليًا. بس المتجر ممكن يعطيك سعر خاص:\n1. افتح المنتج واضغط «راسل المتجر».\n2. اكتب العدد والتاريخ والمدينة، واسأله عن سعر الكمية.\n3. لا تطلب قبل ما يأكدلك العدد والسعر، لأن السلة بتقبل لحد الكمية المتوفرة.", "There is no advertised offer for large orders. The shop may give you a special price:\n1. Open the product and press Message Shop.\n2. Give the number, date and city and ask for a quantity price.\n3. Wait for its answer before ordering; the cart accepts only what is in stock.");
            return await WithAsync(Say(ar, said, said), show, f, ct);
        }
        if (details.Success)
        {
            var raw = Raw(text, details.Groups[1].Value);
            var said = Both($"بصفحة المنتج نفسه: الوصف والخيارات (حجم، نكهة، لون) تحت السعر. إذا «{raw}» مش مكتوب هناك، اضغط «راسل المتجر» واسأله قبل ما تطلب، لأن المتجر هو اللي بعرفه بالزبط.", "On the product's own page: the description and the options (size, flavour, colour) are under the price. If it isn't written there, press Message Shop and ask before ordering.");
            return await WithAsync(Say(ar, said, said), show, f, ct);
        }
        if (edit)
        {
            var said = Both("ما في خانة تعديل بصفحة المنتج، إلا إذا التعديل موجود ضمن خياراته (حجم أو لون أو نكهة). غير هيك:\n1. اضغط «راسل المتجر» واكتب التعديل بالزبط.\n2. استنى يأكدلك إنه بقدر، والسعر والوقت.\n3. اطلب، واكتب التعديل كمان بملاحظات التوصيل.\nانتبه: المنتج المخصّص غالبًا ما بيترجع.", "There is no box for changes on the product page unless the change is one of its options (size, colour, flavour). Otherwise:\n1. Press Message Shop and describe the change.\n2. Wait for it to confirm it can do it, the price and the time.\n3. Order, and repeat the change in the delivery notes.\nCustomised items are usually not refundable.");
            return await WithAsync(Say(ar, said, said), show, f, ct);
        }
        // "في كيكة تخرج بأقل من 60 دينار في عمّان؟"
        var place = CityNote(CityOf(f), ar);
        if (exact.Count > 0) return await WithAsync(Say(ar, $"آه، في «{item.Name}» بـ {N(under!.Value)} دينار أو أقل، ومتوفر هسا.\n{place}", $"Yes, there is {item.En} at {N(under.Value)} JOD or less, available now.\n{place}"), exact, f, ct);
        var cheapest = Match(stock, item).Exact.FirstOrDefault() is { } dearer ? Match(stock, item).Exact.Min(Price) : (decimal?)null;
        return await WithAsync(Say(ar, cheapest is { } from ? $"ما في «{item.Name}» بأقل من {N(under!.Value)} دينار؛ أرخص واحد بـ {N(from)}.{(near.Count > 0 ? $" وهدول أقرب إشي ضمن {N(under.Value)} دينار:" : "")}\n{place}" : $"ما في «{item.Name}» بالمتجر هسا.{(near.Count > 0 ? $" هدول أقرب إشي ضمن {N(under!.Value)} دينار:" : "")}\n{place}",
            cheapest is { } start ? $"There is no {item.En} under {N(under!.Value)} JOD; the cheapest is {N(start)}.{(near.Count > 0 ? " The closest within your budget:" : "")}\n{place}" : $"There is no {item.En} in the store now.{(near.Count > 0 ? " The closest within your budget:" : "")}\n{place}"), near, f, ct);
    }

    async Task<R> TopShopAsync(Item item, List<Product> exact, List<Product> near, string f, bool ar, CancellationToken ct)
    {
        var from = exact.Count > 0 ? exact : near; var owners = from.Select(p => p.ShopOwnerId).Distinct().ToList();
        var rated = await db.Reviews.AsNoTracking().Where(r => r.Product != null && owners.Contains(r.Product.ShopOwnerId) && (r.Status == "Published" || r.Status == "Approved"))
            .GroupBy(r => r.Product!.ShopOwnerId).Select(g => new { g.Key, Rating = g.Average(r => (double)r.Rating), Count = g.Count() }).ToListAsync(ct);
        var best = rated.OrderByDescending(r => r.Rating).ThenByDescending(r => r.Count).FirstOrDefault();
        var missing = exact.Count > 0 ? "" : ar ? $"«{item.Name}» مش موجود بالمتجر هسا، وهدول الأقرب إله.\n" : $"{item.En} isn't in the store right now; these are the closest.\n";
        var today = ar ? "أما التسليم اليوم فما بقدر أضمنه: راسل المتجر من صفحة المنتج واسأله قبل ما تطلب." : "I can't guarantee delivery today: ask the shop from the product page before ordering.";
        if (best == null)
            return await WithAsync(Say(ar, $"{missing}لسا ما في تقييمات منشورة لمتاجرها، فما بقدر أحكيلك مين الأعلى بصدق.{(exact.Count > 0 ? $" هدول المتوفرين من {string.Join(" و", exact.Select(ProductLookup.Shop).Distinct().Take(3))}." : "")}\n{today}", $"{missing}The shops that have it don't have published reviews yet, so I can't honestly name the highest rated.\n{today}"), from, f, ct);
        var picks = from.Where(p => p.ShopOwnerId == best.Key).ToList();
        return await WithAsync(Say(ar, $"{missing}الأعلى تقييمًا: {ProductLookup.Shop(picks[0])}، {best.Rating:0.0} من 5 ({ArabicCount(best.Count, "تقييم واحد", "تقييمين", "تقييمات", "تقييم")}).\n{today}", $"{missing}The highest rated is {ProductLookup.Shop(picks[0])}, {best.Rating:0.0} out of 5 ({best.Count} review{(best.Count == 1 ? "" : "s")}).\n{today}"), picks, f, ct);
    }

    // ---------- advice ----------

    static R CardText(Moment m, string text, bool ar)
    {
        var gender = GiftVoice.Of(text).Gender;
        var r = Say(ar, $"هاي أفكار لكرت {m.Name}، انسخ اللي بعجبك:\n" + string.Join("\n", m.Card.Select(c => $"• «{ForGender(c, gender)}»")) + "\nوين تكتبها؟ بخانة رسالة الهدية بصفحة «ركّب باقتك»، أو بملاحظات التوصيل لمنتج لحاله.",
            $"For the card:\n• \"{m.CardEn}\"\nWrite it in the gift message on the Build Your Package page, or in the delivery notes for a single product.", Package);
        r.Chips.Add(new(ar ? "اختارلي هدية" : "Choose a gift", ar ? $"شو عندكم بناسب {m.Name} بحدود 40 دينار؟" : $"a gift for {m.En} under 40 JOD"));
        return r;
    }

    static bool Outside(string f) => Regex.IsMatch(f, "حديقه|مزرعه|ساحه|سطح|تراس|شاليه|garden|farm|outdoor|rooftop");
    static string Light(string f, bool ar) => Outside(f)
        ? ar ? "المكان مفتوح: صوّر قبل المغرب بساعة، وضيف إضاءة صفرا دافية لبعدها." : "Outdoors: take photos an hour before sunset, and add warm lights for later."
        : ar ? "جوا المكان: خلي خلفية التصوير فاتحة وسادة، والإضاءة بيضا دافية من قدّام مش من ورا." : "Indoors: keep the photo backdrop light and plain, with warm light from the front.";
    static R Colors(Moment? m, string f, bool ar) => Say(ar, $"بقترحلك: {m?.Colors ?? "أبيض وعاجي مع لون واحد بتحبه وذهبي"}.\n• اللون الأول للخلفية والمفارش (حوالي 60%).\n• الثاني للورد والبالونات (30%).\n• الثالث للتفاصيل: شبر وكروت وشموع (10%).\n{Light(f, true)}",
        $"I suggest {m?.ColorsEn ?? "white and ivory with one colour you love, and gold"}.\n• First colour for the backdrop and tablecloths (about 60%).\n• Second for flowers and balloons (30%).\n• Third for details: ribbons, cards and candles (10%).\n{Light(f, false)}", Browse);

    /// <summary>Colours that go with what is put on the gift; otherwise the occasion's own.</summary>
    static readonly (string Said, string Ar)[] WrapWith =
    [
        ("تخرج|شهاده", "كحلي أو أسود مطفي مع شبرة ذهبية"), ("بيبي|مولود", "أبيض مع زهري أو سماوي فاتح"), ("اشتقنالك|رساله من الصف|صف", "وردي هادي أو سماوي مع شبرة بيضا"), ("دكتور", "أبيض مع أخضر نعناعي وشبرة فضية"), ("عمره|حج", "أبيض مع أخضر زيتي وخيط ذهبي"),
        ("ميداليه|كاس", "أسود مع ذهبي"), ("شعار|جامعه", "ورق سادة (أبيض أو كرافت) مع شبرة بلون الشعار نفسه"), ("حرف|اسم", "لون سادة هادي عشان الاسم يبين، مع شبرة ذهبية"), ("ورد|باقه", "أبيض أو كرافت، عشان الألوان تيجي من الورد"), ("مفتاح", "بيج أو كرافت مع شبرة زيتوني"),
        ("رقم", "زهري فاتح أو أبيض مع ذهبي"), ("قلم", "كحلي أو بني جلدي مع شبرة ذهبية"), ("خريطه", "كرافت بني مع شبرة زرقا"), ("تاريخ", "عاجي مع شبرة عنابي أو ذهبية"), ("احفاد|عايل|صوره عائليه", "بيج دافي مع شبرة زيتوني"), ("سياره", "أحمر مع أسود"), ("علامه النجاح|نجاح", "أزرق ملكي مع ذهبي"),
        ("عنوان|غلاف|كتاب", "عاجي مع كحلي"), ("فريق|بطاقه|كرت", "كحلي أو رمادي فاتح مع شبرة بيضا"),
    ];
    static R WrapColors(Moment? m, string with, bool ar)
    {
        var color = WrapWith.FirstOrDefault(w => Regex.IsMatch(with, w.Said)).Ar ?? m?.Colors ?? "أبيض أو كرافت مع شبرة ذهبية";
        return Say(ar, $"بنصحك: {color}.{(m != null && !color.Split(' ').Select(c => c.TrimStart('و')).Intersect(m.Colors.Split(' ').Select(c => c.TrimStart('و'))).Any(c => c.Length > 2) ? $" وإذا بدك ألوان {m.Name} نفسها: {m.Colors}." : "")}\nخليها لونين بس، وواحد منهم فاتح، عشان الهدية تبين مرتبة بالصور.\nلون التغليف ما بينختار من صفحة الدفع: راسل المتجر من صفحة المنتج يأكدلك إنه عنده، واكتبه بملاحظات التوصيل.",
            $"I suggest {m?.ColorsEn ?? "white or kraft paper with a gold ribbon"}. Keep to two colours, one of them light.\nThe wrapping colour can't be chosen at checkout: confirm it with the shop from the product page and write it in the delivery notes.");
    }

    static R StudioSteps(Moment? m, string f, bool ar) => Say(ar, $"«استوديو المناسبات» لاختيار الهدايا: بتحفظ ذوق الشخص وبيقترحله هدايا. لتجهيز المناسبة نفسها:\n1. احجز منسق من «المنسّقين والخدمات»، واكتبله التاريخ والمكان وعدد الضيوف.\n2. اختار الورد والكيك والهدايا من المنتجات.\n3. لتقسيم الميزانية اسألني هون، مثل: «كيف أقسم ميزانية 300 دينار لحفلة؟»\n{(m != null ? $"لـ{m.Name} جرّب ألوان: {m.Colors}. " : "")}{Light(f, true)}",
        $"The Celebration Studio is for choosing gifts: you save a person's taste and it suggests gifts for them. To prepare the event itself:\n1. Book a coordinator and tell them the date, place and number of guests.\n2. Choose flowers, cake and gifts from the products.\n3. Get the coordinator's offer before you spend the rest of your budget.\n{(m != null ? $"For {m.En}, try {m.ColorsEn}. " : "")}{Light(f, false)}", Coordinators, Browse, Studio);

    static R CoordinatorInfo(string f, bool ar)
    {
        var outside = Outside(f); var kids = Regex.IsMatch(f, "اطفال|روضه|kids|children");
        return Say(ar, $"ابعتله هدول، وبيجيك سعر أدق:\n• نوع المناسبة، والتاريخ، وساعة البداية والنهاية.\n• المدينة والعنوان، ومساحة المكان وصور إله.\n• عدد الضيوف{(kids ? "، وكم طفل وأعمارهم" : "")}.\n• شو بدك بالزبط: ديكور، ضيافة، صوت، تصوير.\n• الألوان أو صور لفكرة عجبتك.\n• ميزانيتك التقريبية.\n• {(outside ? "المكان مفتوح: في كهربا وظل، وشو البديل إذا الجو تغيّر؟" : "متى بيقدر يدخل يجهّز، وشو ممنوع بالمكان (تعليق، شموع، صوت عالي)؟")}\nواطلب منه يكتب بالعرض شو داخل بالسعر وشو لأ.",
            $"Send these for an accurate price:\n• The occasion, date, start and end time.\n• City and address, the size of the place and photos of it.\n• Number of guests{(kids ? ", with the children's ages" : "")}.\n• Exactly what you need: decoration, catering, sound, photography.\n• Colours, or photos of an idea you like.\n• Your approximate budget.\n• {(outside ? "Is there electricity and shade, and what is the plan if the weather changes?" : "When can they set up, and what isn't allowed there?")}\nAsk them to write in the offer what the price includes.", Coordinators);
    }

    static R EventBudget(decimal total, Moment? m, bool ar)
    {
        (string Ar, string En, int Share)[] parts = m?.Key switch
        {
            "ramadan" or "family" => [("الأكل والضيافة", "food and hospitality", 60), ("الديكور والطاولات", "decoration and tables", 20), ("التصوير", "photography", 10), ("احتياط", "reserve", 10)],
            "launch" or "opening" => [("التنسيق والديكور والخلفية", "coordination, decoration and backdrop", 40), ("الضيافة", "hospitality", 25), ("التصوير", "photography", 20), ("الطباعة والتوزيعات", "printing and giveaways", 5), ("احتياط", "reserve", 10)],
            "wedding" or "engagement" or "henna" => [("التنسيق والكوشة والورد", "coordination, stage and flowers", 40), ("الضيافة والكيك", "hospitality and cake", 30), ("التصوير", "photography", 20), ("احتياط", "reserve", 10)],
            "kids" or "kindergarten" or "first" or "costume" => [("الديكور والبالونات", "decoration and balloons", 35), ("الكيك والضيافة", "cake and food", 30), ("الأنشطة والتوزيعات للصغار", "activities and favours", 15), ("التصوير", "photography", 10), ("احتياط", "reserve", 10)],
            "tribute" or "yearend" => [("التنسيق والصوت", "coordination and sound", 35), ("الضيافة", "hospitality", 30), ("الدروع والهدايا", "awards and gifts", 15), ("التصوير", "photography", 10), ("احتياط", "reserve", 10)],
            "baby" => [("الديكور والورد", "decoration and flowers", 35), ("الضيافة والشوكولاتة", "hospitality and chocolate", 35), ("التوزيعات", "favours", 10), ("التصوير", "photography", 10), ("احتياط", "reserve", 10)],
            _ => [("التنسيق والديكور", "coordination and decoration", 40), ("الكيك والضيافة", "cake and hospitality", 30), ("التصوير", "photography", 20), ("احتياط", "reserve", 10)],
        };
        var lines = string.Join("\n", parts.Select(p => ar ? $"• {p.Ar}: {N(Math.Round(total * p.Share / 100))} دينار ({p.Share}%)" : $"• {p.En}: {N(Math.Round(total * p.Share / 100))} JOD ({p.Share}%)"));
        return Say(ar, $"هاي قسمة مقترحة لـ {N(total)} دينار{(m != null ? $" لـ{m.Name}" : "")}:\n{lines}\nهاي نصيحة مش أسعار الموقع: ابدأ بالبند الأهم عندك، واطلب عرض سعر من المنسق قبل ما تثبت الباقي.",
            $"A suggested split of {N(total)} JOD{(m != null ? $" for {m.En}" : "")}:\n{lines}\nThis is advice, not the site's prices: start with what matters most and get a coordinator's offer before fixing the rest.", Coordinators, Browse);
    }

    // ---------- advice with products ----------

    async Task<R> SplitAsync(decimal whole, Moment? m, string f, bool ar, CancellationToken ct)
    {
        var fee = OrderService.DeliveryFee; var wrap = Math.Max(1, Math.Round(whole * 0.1m)); var sweet = whole - fee - wrap;
        var stock = await StockAsync(ct);
        bool Sweet(Product p) => p.Category.Name is "Chocolate" or "Cakes";
        var picks = sweet > 0 ? For(stock, m, sweet, false, Sweet) : [];
        var least = stock.Where(p => Sweet(p) && Belongs(p, m)).Select(Price).DefaultIfEmpty(0).Min();
        var fits = picks.Count > 0 ? ar ? "هدول ضمن مبلغ الحلو:" : "These fit the sweets amount:" : least > 0 ? ar ? $"بس أرخص حلو متوفر هسا بـ {N(least)} دينار، يعني {N(least + fee)} مع التوصيل. {(least + fee <= whole ? "بتزبط إذا أخدت التغليف العادي." : $"يعني ناقصك {N(least + fee - whole)}.")}" : $"The cheapest sweets now are {N(least)} JOD, or {N(least + fee)} with delivery." : "";
        if (picks.Count == 0 && least > 0 && least + fee <= whole) picks = For(stock, m, whole - fee, true, Sweet);
        return await WithAsync(Say(ar, $"قسمة {N(whole)} دينار:\n• التوصيل: {N(fee)} (ثابت).\n• التغليف: حوالي {N(wrap)}، واسأل المتجر، ممكن يكون ضمن السعر.\n• الحلو: {N(sweet)}.\n{fits}".TrimEnd(), $"Splitting {N(whole)} JOD:\n• Delivery: {N(fee)} (fixed).\n• Wrapping: about {N(wrap)}; ask the shop, it may be included.\n• Sweets: {N(sweet)}.\n{fits}".TrimEnd()), picks, f, ct);
    }

    static readonly string[] Counts = ["", "", "اثنين", "ثلاثه", "اربعه", "خمسه", "سته", "سبعه", "ثمانيه", "تسعه", "عشره"];
    async Task<R?> TogetherAsync(string who, decimal each, Moment? m, string f, bool ar, CancellationToken ct)
    {
        var count = int.TryParse(who, out var n) ? n : Array.IndexOf(Counts, who); if (count is < 2 or > 60) return null;
        var total = each * count; var left = total - OrderService.DeliveryFee;
        var picks = new List<Product>();
        foreach (var p in For(await StockAsync(ct), m, left).Concat(For(await StockAsync(ct), m, 35))) if (!picks.Contains(p) && picks.All(x => x.Category.Name != p.Category.Name) && picks.Sum(Price) + Price(p) <= left) picks.Add(p);
        if (picks.Count == 0) return Say(ar, $"مجموعكم {N(total)} دينار، ومع التوصيل بيضل {N(left)} للهدية، وما في إشي متوفر بهالسعر هسا.", $"Together you have {N(total)} JOD, leaving {N(left)} after delivery, and nothing is available at that price now.", Browse);
        var sum = picks.Take(3).Sum(Price);
        return await WithAsync(Say(ar, $"مجموعكم {N(total)} دينار، وبعد التوصيل ({OrderService.DeliveryFee:0.##}) بيضل {N(left)} للهدية.\n{(picks.Count > 1 ? $"بتقدروا تجمعوا هدول مع بعض بـ {N(sum)} دينار، أو تاخدوا واحد منهم:" : "هاد أنسب إشي:")}\nالدفع بيكون من شخص واحد، فاجمعوا المبلغ عنده قبل الطلب.",
            $"Together you have {N(total)} JOD; after delivery ({OrderService.DeliveryFee:0.##}) {N(left)} is left for the gift.\n{(picks.Count > 1 ? $"You could take all of these for {N(sum)} JOD, or just one:" : "The best fit:")}\nOne person pays, so collect the money first."), picks, f, ct);
    }

    async Task<R> CakeSizeAsync(int guests, Moment? m, string f, bool ar, CancellationToken ct)
    {
        int low = Math.Max(1, (int)Math.Floor(guests / 10.0)), high = Math.Max(low + 1, (int)Math.Ceiling(guests / 8.0));
        var cakes = (await StockAsync(ct)).Where(p => p.Category.Name == "Cakes" && Belongs(p, m) && !Regex.IsMatch(p.Name, "brownies|cups", RegexOptions.IgnoreCase)).OrderByDescending(Price).ToList();
        return await WithAsync(Say(ar, $"لـ {guests} شخص احسب تقريبًا {low}–{high} كيلو (كل كيلو بكفي 8 لـ 10 أشخاص).{(guests > 25 ? " كيكة وحدة غالبًا ما بتكفي: خد كيكة للتصوير والقص، ومعها كب كيك أو كيكة سادة ثانية للتوزيع." : "")}\nالحجم والحصص بيحددهم المتجر: شوف الوصف والخيارات بصفحة الكيكة، وإذا مش مكتوبين راسله واكتب العدد قبل ما تطلب.{(cakes.Count > 0 ? "\nهدول أكبر الخيارات سعرًا من المتوفر:" : "")}",
            $"For {guests} people plan roughly {low}–{high} kg (a kilo serves 8 to 10).{(guests > 25 ? " One cake is rarely enough: take one for the photos and add cupcakes or a plain second cake." : "")}\nThe shop sets sizes and portions: check the description and options, and if they aren't written, message it with the number before ordering.{(cakes.Count > 0 ? "\nThe largest-priced cakes available:" : "")}"), cakes, f, ct);
    }

    async Task<R?> CakeOrBoxAsync(Moment? m, string f, bool ar, CancellationToken ct)
    {
        var stock = await StockAsync(ct);
        var cakes = stock.Where(p => p.Category.Name == "Cakes" && Belongs(p, m)).ToList(); var boxes = stock.Where(p => p.Category.Name is "Gifts" or "Chocolate" && Belongs(p, m) && !EmptyBox(p) && Regex.IsMatch(p.Name + " " + p.Description, @"\bbox\b", RegexOptions.IgnoreCase)).ToList();
        if (cakes.Count == 0 || boxes.Count == 0) return null;
        var (cake, box) = cakes.SelectMany(c => boxes.Select(b => (c, b))).OrderBy(x => Math.Abs(Price(x.c) - Price(x.b))).ThenBy(x => Math.Abs(Price(x.c) - 30)).First();
        var first = m is not { Cake: false };
        var why = first ? ar ? "بنصحك بالكيكة إذا في لمّة، لأنها بتنشاف وبتنقص مع الكل. وإذا الهدية بتوصل لشخص لحاله، البوكس أحلى وبيضل معه." : "I'd take the cake if people are gathering, since everyone shares it. For one person alone, the box is nicer and lasts."
            : ar ? "بنصحك بالبوكس: أسهل بالتوصيل، ما بيخرب بسرعة، وبيضل ذكرى. الكيكة أحلى بس إذا في لمّة بنفس اليوم." : "I'd take the box: easier to deliver, it doesn't spoil and it lasts. A cake is better only if people gather that day.";
        return await WithAsync(Say(ar, $"{(m != null ? $"لـ{m.Name}: " : "")}{why}\nوهدول تقريبًا بنفس السعر: الكيكة بـ {N(Price(cake))} والبوكس بـ {N(Price(box))} دينار. وإذا بدك تخصيص (اسم أو تصميم)، راسل المتجر قبل الطلب.", $"{(m != null ? $"For {m.En}: " : "")}{why}\nThese are close in price: the cake at {N(Price(cake))} and the box at {N(Price(box))} JOD. For a name or design, message the shop first."), first ? [cake, box] : [box, cake], f, ct);
    }

    /// <param name="Found">Words in the product's text that show it. Null: nothing here can show it, so <paramref name="Instead"/> is said.</param>
    /// <param name="Near">What to offer when nothing shows it.</param>
    sealed record Taste(string Said, string? Found, string Near, string Instead);
    static readonly Taste[] Tastes =
    [
        new("ذهبي|gold", @"\bgold", "box|ivory", "اخترت الأقرب للستايل الفخم"), new("ازرق|blue", @"\bblue\b", "vase|box", "اخترت ألوان هادية بتليق معه"), new("نباتات|زرع|plant", @"\bplants?\b", "vase", "الورد بفازة أقرب إشي إلها"), new("تمر|dates", @"\bdates\b", "chocolate", "اخترت حلو قريب منه"),
        new("شوكولا|chocolate", "chocolate|truffle", "chocolate", ""), new("قراءه|كتب|read", @"\bbooks?\b", "candle|coffee|mocha|box", "اخترت إشي بمشي مع قعدة قراءة هادية"), new("خط (?:ال)?عربي|calligraphy", "calligraph", "box|ivory", "كتابة اسم أو جملة بخط عربي بتطلبها من المتجر، وهدول بليقوا معها"), new("تطريز|embroid", "embroid", "satin|box", "اخترت إشي مرتب وناعم"),
        new("هادي|calm|soft|pastel", "blush|ivory|pastel|soft|lavender", "vase", "اخترت ألوان ناعمة"), new("غريب|unusual|unique", "lotus|macaron|drip|stitch|unique", "macaron|drip", "اخترت أكثر التصاميم اختلافًا"), new("ديكور|بسيط|decor|simple", "vase|candle|minimal", "vase|candle", "اخترت إشي بينحط بالبيت"), new("ياسمين|jasmine", "jasmine", "ivory|lavender|white", "اخترت ورد فاتح وناعم قريب من روحه"),
        new("عطور|عطر|perfume|scent", "scent|fragran|vanilla|lavender", "candle|vase", "اخترت إشي ريحته حلوة"), new("قهوه|coffee", "coffee|mocha|espresso", "truffle|chocolate", "اخترت حلو بمشي مع القهوة"), new("عملي|مفيد|practical|useful", @"\breusable|storage|organi[sz]", "candle|vase|box", "اخترت إشي بينستعمل أو بيضل بالبيت"),
        new("ورد|rose|flower", @"\brose", "rose", ""), new("ترتيب|مرتب|tidy", "organi[sz]|storage", "box", "البوكسات المرتبة أقرب إشي لذوقه"), new("رياضه|sport", @"\bsports?\b|fitness", "date|box", "اخترت إشي خفيف ومرتب"), new("ابيض|white", @"\bwhite\b|ivory", "ivory|vase", "اخترت ألوان فاتحة"), new("اسود|black", @"\bblack\b", "signature|dark|cocoa|box", "اخترت ستايل غامق وفخم"),
        new("سيارات|سياره|cars", @"\bcars?\b", "signature|box", "كيكة بشكل سيارة بتطلبها من المتجر، وهدول خيارات جاهزة"), new("بنفسجي|purple|violet", "purple|violet|lavender", "vase", "اخترت أقرب درجات إله"), new("تصوير|photograph", @"\bcamera\b", "vase|macaron|floral", "اخترت إشي شكله بيطلع حلو بالصور"), new("الوان|colou?r", "colou?rful|macaron|vibrant|sunshine", "berry|floral", "اخترت أكثر إشي مليان ألوان"),
    ];
    async Task<R?> TasteAsync(Moment? m, string taste, string quote, GiftVoice.Who who, string f, bool ar, CancellationToken ct)
    {
        if (Tastes.FirstOrDefault(t => Regex.IsMatch(taste, t.Said)) is not { } known) return null;
        var stock = await StockAsync(ct);
        List<Product> Having(string words) => For(stock, m, null, false, p => Regex.IsMatch(p.Name + " " + p.Description, words, RegexOptions.IgnoreCase));
        var shown = known.Found == null ? [] : Having(known.Found);
        // A plain product that has it beats three that do not.
        var picks = shown.Concat(Having(known.Near)).Concat(For(stock, m, null)).Distinct().Take(3).ToList();
        if (picks.Count == 0) return null;
        var for_ = m != null ? ar ? $" لـ{m.Name}" : $" for {m.En}" : "";
        var lead = shown.Count > 0
            ? ar ? $"مع «{quote}»، اختياري الأول{for_}: «{Once(picks[0].Name)}»، لأنه مكتوب بوصفه إشي من ذوق{(who.Gender == 'f' ? "ها" : who.Gender == 'm' ? "ه" : "هم")}.{(shown.Count < picks.Count ? " والباقي قريب منه." : "")}" : $"With that taste, my first choice{for_} is {Once(picks[0].Name)}, because its own description matches it."
            : ar ? $"ما في بالمتجر إشي مكتوب عليه هالذوق بالزبط («{quote}»)، ف{known.Instead}{for_}. أولهم «{Once(picks[0].Name)}»." : $"Nothing in the store says exactly that, so I chose the closest{for_}, starting with {Once(picks[0].Name)}.";
        return await WithAsync(Say(ar, lead + "\nاحكيلي ميزانيتك إذا بدك أضيّق الاختيار.", lead + "\nTell me your budget to narrow it down."), picks, f, ct);
    }

    async Task<R> PersonalAsync(Moment? m, string detail, string text, string f, bool ar, CancellationToken ct)
    {
        var raw = Raw(text, detail);
        var stock = await StockAsync(ct);
        var able = stock.Where(p => Regex.IsMatch(p.Name + " " + p.Description, "personali[sz]|custom|engrav|with (?:a |your )?name", RegexOptions.IgnoreCase) && Belongs(p, m)).ToList();
        if (Regex.IsMatch(detail, "^(?:باقه|بوكيه|زهور)")) return await WithAsync(Say(ar, $"هاي بتركّبها بنفسك: من صفحة «ركّب باقتك» اختار الهدية من قسم وباقة الورد من قسم ثاني، واكتب رسالتك. إذا بدك {raw} جوا نفس البوكس، راسل المتجر قبل الطلب. ممكن تبدأ من هدول:", "You can build this yourself: on the Build Your Package page choose the gift from one category and the flowers from another, and add a message. To have the flowers inside the same box, ask the shop first. You could start from these:", Package), For(stock, m, null).OrderBy(p => p.Category.Name != "Flowers"), f, ct);
        var words = Regex.IsMatch(detail, "عباره|رساله|بطاقه|كرت|كلمه|جمله|message|card");
        var said = words
            ? ar ? $"هاي أسهل وحدة: ركّب باقتك، واكتب الكلام اللي بدك ياه ({raw}) بخانة رسالة الهدية لحد 500 حرف، والمتجر بيشوفها مع الطلب." : "That's the easy one: build a package and write it in the gift message (up to 500 characters); the shop sees it with the order."
            : ar ? $"المتاجر نفسها هي اللي بتعملها، وما في منتج جاهز مكتوب عليه «{raw}». الطريقة:\n1. اختار هدية قريبة من فكرتك (كيكة للرسم والكتابة، أو بوكس للأشياء الصغيرة).\n2. اضغط «راسل المتجر» واطلب «{raw}»، وابعتله الصورة أو الكتابة بالزبط.\n3. اطلب بعد ما يأكدلك السعر والوقت، لأن المخصّص غالبًا ما بيترجع." : "The shops make these; no ready product lists it. How:\n1. Choose a gift close to your idea (a cake for drawing or writing, a box for small items).\n2. Press Message Shop, ask for it and send the exact picture or text.\n3. Order once it confirms the price and time; customised items are usually not refundable.";
        var lead = able.Count > 0 ? ar ? "\nهدول مكتوب بوصفهم إنهم بينعملوا حسب الطلب:" : "\nThese say they can be made to order:" : ar ? "\nهدول ممكن تبدأ منهم:" : "\nYou could start from these:";
        return await WithAsync(Say(ar, said + lead, said + lead, Package), able.Concat(For(stock, m, null, false, p => p.Category.Name is "Cakes" or "Gifts")).Distinct(), f, ct);
    }

    // ---------- services ----------

    static readonly (string Said, string Found, string Type)[] Parts =
    [
        ("تصوير|صور|مصور", "photo", "Photographer"), ("صوت|سماعات|دي جي", @"sound|\bdj\b|speaker", "EventCoordinator"), ("بالون", "balloon", "EventCoordinator"), ("حلويات|توزيعات", "dessert|sweet|favou?r|giveaway", "EventCoordinator"), ("بوفيه|ضيافه", "buffet|cater|hospitality", "EventCoordinator"),
        ("كوشه", "stage|kosha", "EventCoordinator"), ("خلفيه|لوحه|شعار|طباعه", "backdrop|sign|print|logo", "EventCoordinator"), ("اضاءه", "light", "EventCoordinator"), ("ورد|زهور", "flower|floral", "EventCoordinator"), ("ديكور|تراثي", "decor", "EventCoordinator"), ("طاولات|طاوله|جلسات", "table|seating", "EventCoordinator"),
    ];
    /// <summary>"Which packages include balloons?" and "can I book only the balloons?": services whose own text has it, otherwise who to ask.</summary>
    async Task<R?> PartAsync(string part, bool package, string text, string f, bool ar, CancellationToken ct)
    {
        var known = Parts.FirstOrDefault(p => Regex.IsMatch(part, p.Said)); if (known.Said == null) return null;
        var all = await Services(s => true, ct);
        var having = all.Where(s => Regex.IsMatch($"{s.Name} {s.Category} {s.Description}", known.Found, RegexOptions.IgnoreCase)).ToList();
        var r = await ServicesAsync(new Ask(ar ? "تنسيق " + part : part, null, [], []), having.FirstOrDefault()?.Type is "Photographer" or "ActivityProvider" ? having[0].Type! : known.Type, ar ? "ar" : "en", ct);
        r.Asked = null; r.KeepContext = true; r.Chips.Clear();
        r.Cards = r.Cards.OrderByDescending(c => having.Any(h => h.ClientId == c.ProductId)).ToList();
        if (having.Count > 0) r.Cards.RemoveAll(c => having.All(h => h.ClientId != c.ProductId));
        var spoken = Raw(text, part);
        r.Reply = package
            ? ar ? $"{(having.Count > 0 ? $"هاي الخدمات اللي مكتوب بوصفها «{spoken}»." : $"ما في باقة جاهزة مكتوب فيها «{spoken}» هسا.{(r.Cards.Count > 0 ? " هاي أقرب الخدمات:" : "")}")}\n«{spoken}» بيجي من منسقين المناسبات، مش من باقات الهدايا (هاي ورد وكيك وشوكولاتة). ابعت طلب للمنسق واكتب إنك بدك ياه، وبيرجعلك بعرض سعر شامل." : $"{(having.Count > 0 ? "These services mention it." : "No ready package lists it right now." + (r.Cards.Count > 0 ? " The closest services:" : ""))}\nIt comes from event coordinators, not gift packages (flowers, cakes and chocolate). Send a request that asks for it and you'll get a full price offer."
            : ar ? $"{(having.Count > 0 ? "آه، ممكن. هاي الخدمات اللي بتذكره بوصفها." : $"ما في خدمة منفصلة اسمها «{spoken}» هسا، بس بتقدر تطلبه لحاله من المنسق.")}\nافتح الخدمة، اختار الموعد، واكتب بخانة المتطلبات: «بدي {spoken} بس». المنسق بيرد عليك إذا بقدر، وبعرض سعر على هالجزء." : $"{(having.Count > 0 ? "Yes, possibly. These services mention it." : "No separate service has that name right now, but you can ask a coordinator for just that.")}\nOpen the service, choose a date and write in the requirements that you want only this part. The coordinator answers with a price for it.";
        if (r.Cards.Count == 0) { r.Kind = "support"; if (ar) r.Reply += "\nهسا ما في خدمات متاحة من هالنوع، فراسل الدعم إذا مستعجل."; }
        return r;
    }

    async Task<R> CoordinatorForAsync(Moment? m, string f, bool ar, CancellationToken ct)
    {
        var city = CityOf(f); var all = (await Services(s => true, ct)).Where(s => s.Type is not ("Photographer" or "ActivityProvider")).ToList();
        var here = city is { } c ? all.Where(s => s.City != null && (s.City.Contains(c.En, StringComparison.OrdinalIgnoreCase) || ArabicText.Fold(s.City).Contains(ArabicText.Fold(c.Ar), StringComparison.Ordinal))).ToList() : all;
        var r = await ServicesAsync(new Ask((ar ? "تنسيق " : "") + (m?.En ?? ""), null, [], []), "EventCoordinator", ar ? "ar" : "en", ct);
        r.Asked = null; r.KeepContext = true; r.Chips.Clear();
        if (here.Count > 0) r.Cards.RemoveAll(x => here.All(h => h.ClientId != x.ProductId));
        bool Evidence(ServiceRow s) => m != null && Regex.IsMatch($"{s.Name} {s.Category} {s.Description}", m.Key switch { "kids" or "first" or "birthday" => "birthday", "engagement" => "engage|wedding", "wedding" or "henna" => "wedding|henna", "graduation" or "kindergarten" => "graduat", "baby" => "baby", "opening" or "launch" => "launch|opening|corporate", _ => m.Key }, RegexOptions.IgnoreCase);
        var proven = r.Cards.Any(x => all.FirstOrDefault(s => s.ClientId == x.ProductId) is { } s && Evidence(s));
        var where = city is { } at ? ar ? $" في {at.Ar}" : $" in {at.En}" : "";
        r.Reply = r.Cards.Count == 0 ? ar ? "ما في منسقين متاحين هسا. راسل الدعم مع المدينة والتاريخ، وبساعدوك." : "No coordinators are available right now. Message support with your city and date."
            : (here.Count == 0 ? ar ? $"ما في منسق مسجّل{where} هسا. هاد المتاح بمدن ثانية؛ اسأله إذا بيوصل لعندك وكم أجرة التنقل." : $"No coordinator is listed{where} right now. These work in other cities; ask whether they travel to you and what it costs."
            : ar ? $"هدول المتاحين{where}." : $"These are available{where}.")
            + (proven ? ar ? $" وخدمتهم مكتوب إنها بتناسب {m!.Name}." : " Their service mentions your occasion." : ar ? $" بس مش مكتوب بخدمتهم خبرة محددة{(m != null ? $" بـ{m.Name}" : "")}، فما بقدر أضمنها." : " Their service doesn't state experience with this occasion, so I can't vouch for it.")
            + (ar ? "\nقبل ما تختار: شوف صور شغله وتقييماته، واسأله عن مناسبة شبيهة عملها." : "\nBefore choosing, look at their portfolio and reviews, and ask about a similar event they did.");
        if (r.Cards.Count == 0) { r.Kind = "support"; r.Links.Add(new(ar ? Help.Ar : Help.En, Help.Href, "Help request")); }
        return r;
    }

    // ---------- how these questions are asked (folded text: ة is ه, أ is ا) ----------

    const string What = @"(?:شو|ايش|اي|كيف|ساعد\p{L}*|اقترح\p{L}*|اعطي\p{L}*)";
    [GeneratedRegex(What + @"\s(?:.*\s)?(?:اكتب|نكتب|احط|كلام|عباره|جمله|نص)\p{L}*\s(?:.*\s)?(?:ال|ع|عل[يى] ال|عال)?(?:كرت|بطاقه|كارد)|(?:كرت|بطاقه)\s.*" + What + @"\s(?:.*\s)?(?:اكتب|نكتب|احط)|\bwhat (?:do|should|can) i write\b.*\bcard\b")] private static partial Regex WhatToWrite();
    [GeneratedRegex(@"استوديو\s.*(?:اجهز|ارتب|انظم|اخطط|نجهز|احضر)\s|\bstudio\b.*\b(?:plan|prepare|organi[sz]e)\b")] private static partial Regex StudioFor();
    [GeneratedRegex(@"(?:لوحه الوان|شو (?:ال)?الوان|اي (?:ال)?الوان|الوان (?:ب?تناسب|بتليق|حلوه ل)|colou?r palette|what colou?rs)")] private static partial Regex Palette();
    [GeneratedRegex(@"لون\s(?:.*\s)?(?:التغليف|تغليف|الشبره|الورق)\s(?:.*\s)?مع\s+(.+)$")] private static partial Regex WrapColor();
    [GeneratedRegex(@"(?:شو|ايش)\s(?:ال)?(?:معلومات|تفاصيل|اشياء)\s.*(?:ابعت|ابعث|احكي|اعطي)\p{L}*\s.*(?:منسق|مصور|مزود)|what (?:information|details).*(?:coordinator|photographer)")] private static partial Regex AsksCoordinatorInfo();
    [GeneratedRegex(@"(?:تغير|غيرت|غيرنا|تبدل|نقلت|نقلنا)\s(?:.*\s)?مكان\s.*(?:حجز|خدمه|المنسق)|مكان\s.*(?:تغير|تبدل)\s.*(?:حجز|خدمه)")] private static partial Regex PlaceMoved();
    [GeneratedRegex(@"(?:مين|شو)\s(?:.*\s)?(?:فاضي|متاح|متوفر)\p{L}*\s(?:.*\s)?بين\s")] private static partial Regex FreeBetween();
    [GeneratedRegex(@"(?:عن بعد|من بعيد|من برا)\s.*(?:السعر|الفاتوره)|مفاجا\p{L}*\s.*(?:ما يبين|ما يظهر|يخفي|اخفي)\s.*(?:السعر|الفاتوره)")] private static partial Regex HideFromAfar();
    [GeneratedRegex(@"(\d{1,3})\s*(?:شخص|اشخاص|ضيف|ضيوف|معزوم|معازيم|نفر|people|guests|persons)")] private static partial Regex Guests();
    [GeneratedRegex(@"حجم|قديش|كم كيلو|كم (?:ال)?وزن|بتكفي|بكفي|size|how big|enough")] private static partial Regex HowBig();
    [GeneratedRegex(@"(?:احنا|نحنا|نحن)\s(اثنين|ثلاثه|اربعه|خمسه|سته|سبعه|ثمانيه|تسعه|عشره|\d{1,2})\s.*(?:نشترك|نجمع|نتشارك|كل واحد|كل وحده)")] private static partial Regex Together();
    [GeneratedRegex(@"(?:اوزع|اقسم|نوزع|نقسم|اقسمها|توزيع)\s.*(?:التغليف|تغليف)\s.*(?:التوصيل|توصيل)|(?:اوزع|اقسم)\s.*(?:التوصيل|توصيل)\s.*تغليف")] private static partial Regex SplitGift();
    [GeneratedRegex(@"ميزاني\p{L}*\s.*(?:تنظيم|لتنظيم|حفل\p{L}*|عرس|مناسبه)\s.*(?:اقسم|بقسم|اوزع|بوزع|توزيع|نقسم)\p{L}*|(?:اقسم|بقسم|اوزع|بوزع)\p{L}*\s.*ميزاني\p{L}*\s.*(?:حفل\p{L}*|عرس|مناسبه|خدمات)")] private static partial Regex SplitEvent();
    [GeneratedRegex(@"(?:ال)?(?:منسق\p{L}*|منظم\p{L}*)\s(?:.*\s)?(?:ال)?(?:خبره|خبير|متخصص|شاطر)\p{L}*|(?:مين|اي)\s(?:.*\s)?(?:منسق|منظم)\p{L}*\s(?:.*\s)?(?:بتنصح|احسن|افضل)")] private static partial Regex ExperiencedIn();
    [GeneratedRegex(@"باقات\s(?:.*\s)?(?:بتشمل|فيها|تشمل|معها)\s(.+?)(?:\s(?:بمناسبه|ل?حفل\p{L}*|عشان)(?!\p{L}).*)?$")] private static partial Regex PackageWith();
    [GeneratedRegex(@"(?:احجز|اطلب|حجز)\s(.+?)\s(?:بشكل منفصل|لحال\p{L}*|لوحد\p{L}*|منفصل)\s.*(?:خدمات|منسق|مناسبه)")] private static partial Regex BookPart();
    [GeneratedRegex(@"باق\p{L}+\s.*(?:بتوصل|توصل|بتلحق|تلحق|توصيل)\s.*(?:بكرا|بكره|اليوم)")] private static partial Regex PackageTomorrow();
    [GeneratedRegex(@"(?:ضل|باقي|بقي|معي|عندي|خلال|بعد)\s(?:.*\s)?(?:ساعتين|ساعه|2 ساعات)(?!\p{L}).*$|\b(?:two|2) hours\b")] private static partial Regex HoursLeft();
    [GeneratedRegex(@"(?:افكار\p{L}*|هديه|شو اجيب|شو اعمل|ideas?|gift)")] private static partial Regex WantsIdea();
    private static TwoParts TwoHours() => new(HoursLeft(), WantsIdea());
    /// <summary>Both have to be said, in any order.</summary>
    readonly record struct TwoParts(Regex One, Regex Two) { public bool IsMatch(string f) => One.IsMatch(f) && Two.IsMatch(f); }
    [GeneratedRegex(@"كيك\p{L}*\s(?:.*\s)?(?:ولا|او|والا)\s(?:.*\s)?بوكس|بوكس\s(?:.*\s)?(?:ولا|او|والا)\s(?:.*\s)?كيك|\bcake or (?:a )?(?:gift )?box\b")] private static partial Regex CakeOrBox();
    [GeneratedRegex(@"[«""“](.{3,60}?)[»""”]")] private static partial Regex Quoted();
    [GeneratedRegex(@"ذوق|وصفت\p{L}*|بجمله")] private static partial Regex DescribesTaste();
    [GeneratedRegex(@"ارخص\s.*(?:غير|بدون|ما عدا|الا)\s(.+)$")] private static partial Regex CheapestBut();
    [GeneratedRegex(@"(?:هديه|هدايا)\s(?:فيها|عليها|معها)\s(.+?)\s(?:مين|وين|ومين)\s(?:.*\s)?(?:بعمل|يعمل|بيعمل|بسوي|بلاقي)\p{L}*")] private static partial Regex WhoMakes();
    [GeneratedRegex(@"(?:شو|ايش)\s(?:عندكم|في عندكم|في)\s.*(?:بناسب|يناسب|بليق|لمناسبه)\s.*(?:بحدود|تحت|ب|اقل من)\s*\d")] private static partial Regex SuitsMoment();
    [GeneratedRegex(@"(?:ابحث|بحثت|ادور|دورت|بدور)\s.*(?:ما بطلع|ما طلع|ما بلاقي|ما لقيت|ما في نتايج)\p{L}*\s")] private static partial Regex SearchFails();
    [GeneratedRegex(@"صور\s(?:.*\s)?(?:زباين|زبائن|ناس|عملاء)")] private static partial Regex BuyersPhotos();
    [GeneratedRegex(@"(?:اعلي|احسن|افضل)\s(?:متجر|محل)\s.*(?:تقييم|عنده|عندو)")] private static partial Regex TopShop();
    [GeneratedRegex(@"(?:البديل|بديل)\s.*(?:خلص|خلصت|نفد|مش متوفر|مش موجود)")] private static partial Regex InsteadOf();
    [GeneratedRegex(@"(?:متي|ايمتي|اي ساعه|اقرب موعد)\s.*(?:استلام|استلم|اخذ)\p{L}*\s.*(?:محل|متجر)")] private static partial Regex PickupTime();
    [GeneratedRegex(@"(?:بمحلين|محلين|بمتجرين|متجرين|اكثر من محل)\s.*(?:تقارن|قارن|ارخص|اوفر)\p{L}*|(?:قارن|تقارن)\p{L}*\s.*(?:محلين|متجرين)")] private static partial Regex AtTwoShops();
    [GeneratedRegex(@"(?:عرض|خصم|سعر خاص|عروض)\s.*(?:طلبات (?:ال)?كبيره|للطلبات الكبيره|كميات|كميه|جمله)")] private static partial Regex BulkOffer();
    [GeneratedRegex(@"(?:تفاصيل|معلومات)\s(?:عن\s)?.*\s(?:زي|مثل)\s(.+)$")] private static partial Regex DetailsOf();
    [GeneratedRegex(@"\sمع\s.*(?:اطلب|طلب|اعمل)\s(?:ال)?تعديل\p{L}*\s(?:من|عل[يى]|ع)\s*(?:ال)?موقع")] private static partial Regex EditOnSite();
    [GeneratedRegex(@"(?:اقل من|تحت|لحد|بحدود|ارخص من)\s*\d+(?:\.\d+)?\s*(?:دينار|دنانير|jd|jod)?\s.*(?:في|ب|عل[يى])\s?\p{L}+")] private static partial Regex InCityUnder();
    [GeneratedRegex(@"(\d{1,5}(?:\.\d{1,2})?)\s*(?:دينار|دنانير|ليره|jod|jd|dinars?)")] private static partial Regex AmountText();
    [GeneratedRegex(@"\{([^|{}]*)\|([^{}]*)\}")] private static partial Regex Either();
}
