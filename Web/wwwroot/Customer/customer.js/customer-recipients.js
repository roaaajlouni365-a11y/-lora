document.addEventListener(
    "DOMContentLoaded",
    function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

        const currentCustomer =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentCustomer"
                )
            );


        // =========================
        // PROTECT PAGE
        // =========================

        if (!currentCustomer) {

            window.location.href =
                "customer-login.html";

            return;

        }


        const recipientsGrid =
            document.getElementById(
                "recipientsGrid"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        const recipientModal =
            document.getElementById(
                "recipientModal"
            );

        const deleteModal =
            document.getElementById(
                "deleteModal"
            );

        const recipientForm =
            document.getElementById(
                "recipientForm"
            );

        const recipientSearch =
            document.getElementById(
                "recipientSearch"
            );

        const relationshipFilter =
            document.getElementById(
                "relationshipFilter"
            );


        const recipientName =
            document.getElementById(
                "recipientName"
            );

        const relationship =
            document.getElementById(
                "relationship"
            );

        const birthday =
            document.getElementById(
                "birthday"
            );

        const gender =
            document.getElementById(
                "gender"
            );

        const age =
            document.getElementById(
                "age"
            );

        const interests =
            document.getElementById(
                "interests"
            );

        const recipientNotes =
            document.getElementById(
                "recipientNotes"
            );


        let recipientPage = 1;
        let editingId =
            null;

        let deletingId =
            null;


        // =========================
        // STORAGE
        // =========================

        function getRecipients() {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            "customerRecipients"
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        function saveRecipients(
            recipients
        ) {

            localStorage.setItem(
                "customerRecipients",
                JSON.stringify(
                    recipients
                )
            );

        }


        function belongsToCustomer(record) { return EventBoxCustomerRecords.owns(record, currentCustomer); }


        // =========================
        // HELPERS
        // =========================

        function initials(name) {

            return String(
                name || ""
            )
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map(
                    word =>
                        word.charAt(0)
                            .toUpperCase()
                )
                .join("") ||
                "R";

        }


        function formatBirthday(value) {

            if (!value) {
                return "Not set";
            }


            const date =
                new Date(
                    value +
                    "T00:00:00"
                );


            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {

                return "Not set";

            }


            return date.toLocaleDateString(
                "en-GB",
                {
                    day: "2-digit",
                    month: "long"
                }
            );

        }


        function getInterestList(
            recipient
        ) {

            if (
                Array.isArray(
                    recipient.interests
                )
            ) {

                return recipient.interests;

            }


            if (
                typeof recipient.interests ===
                "string"
            ) {

                return recipient.interests
                    .split(",")
                    .map(
                        item =>
                            item.trim()
                    )
                    .filter(Boolean);

            }


            return [];

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            recipients
        ) {

            const birthdays =
                recipients.filter(
                    recipient =>
                        Boolean(
                            recipient.birthday
                        )
                );


            const withInterests =
                recipients.filter(
                    recipient =>
                        getInterestList(
                            recipient
                        ).length > 0
                );


            document.getElementById(
                "totalRecipients"
            ).textContent =
                recipients.length;


            document.getElementById(
                "birthdayCount"
            ).textContent =
                birthdays.length;


            document.getElementById(
                "interestCount"
            ).textContent =
                withInterests.length;

        }


        // =========================
        // RENDER
        // =========================

        function renderRecipients() {

            const allRecipients =
                getRecipients()
                    .filter(
                        belongsToCustomer
                    );


            const query =
                recipientSearch.value
                    .trim()
                    .toLowerCase();


            const selectedRelationship =
                relationshipFilter.value;


            const filtered =
                allRecipients.filter(
                    function (recipient) {

                        const name =
                            String(
                                recipient.name ||
                                recipient.fullName ||
                                ""
                            ).toLowerCase();


                        const relation =
                            String(
                                recipient.relationship ||
                                ""
                            );


                        const matchesSearch =
                            !query ||
                            name.includes(
                                query
                            ) ||
                            relation
                                .toLowerCase()
                                .includes(
                                    query
                                );


                        const matchesRelationship =
                            selectedRelationship ===
                                "all" ||
                            relation ===
                                selectedRelationship;


                        return (
                            matchesSearch &&
                            matchesRelationship
                        );

                    }
                );


            recipientsGrid.innerHTML =
                "";


            document.getElementById(
                "recipientSummary"
            ).textContent =
                allRecipients.length === 1
                    ? "1 recipient"
                    : allRecipients.length +
                      " recipients";


            updateStats(
                allRecipients
            );


            if (
                filtered.length === 0
            ) {

                recipientsGrid.style.display =
                    "none";


                emptyState.style.display =
                    "block";


                return;

            }


            recipientsGrid.style.display =
                "grid";


            emptyState.style.display =
                "none";


            let pager=document.getElementById('recipientPagination');if(!pager){pager=document.createElement('nav');pager.id='recipientPagination';pager.setAttribute('aria-label','Recipient pages');recipientsGrid.after(pager)}pager.replaceChildren();recipientPage=Math.min(recipientPage,Math.max(1,Math.ceil(filtered.length/6)));window.EloraShowMore.render(pager,Math.min(recipientPage*6,filtered.length),filtered.length,()=>{recipientPage++;renderRecipients()})
            filtered.slice(0,recipientPage*6).forEach(
                function (recipient) {

                    const name =
                        recipient.name ||
                        recipient.fullName ||
                        "Recipient";


                    const interestList =
                        getInterestList(
                            recipient
                        );


                    const interestText =
                        interestList.length > 0
                            ? interestList
                                .slice(
                                    0,
                                    4
                                )
                                .join(", ")
                            : "No interests saved yet.";


                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "recipient-card";


                    card.dataset.birthday = recipient.birthday || '';
                    card.addEventListener('click',event=>{if(event.target.closest('.details-btn')) localStorage.setItem('giftRecipientContext',JSON.stringify({recipientId:recipient.id,recipientName:name,relationship:recipient.relationship||null,age:recipient.age||null,gender:recipient.gender||null,interests:interestList,birthday:recipient.birthday||null}));});
                    card.innerHTML = `
                        <div class="recipient-avatar">
                            ${safeHtml(initials(name))}
                        </div>

                        <h3>
                            ${safeHtml(name)}
                        </h3>

                        <span class="relationship">
                            ${safeHtml(recipient.relationship || "Other")}
                        </span>


                        <div class="recipient-info">

                            <div>

                                <span>
                                    Birthday
                                </span>

                                <strong>
                                    ${formatBirthday(recipient.birthday)}
                                </strong>

                            </div>


                        </div>


                        <p class="interests">
                            ${safeHtml(interestText)}
                        </p>


                        <div class="card-actions">

                            <a
                                href="customer-ai-recommendation.html?source=recipient&recipientId=${encodeURIComponent(recipient.id)}"
                                class="card-btn details-btn"
                            >
                                Find a Gift
                            </a>

                            <button
                                type="button"
                                class="card-btn"
                                data-reminder="${recipient.id}"
                            >
                                Set Reminder
                            </button>

                            <button
                                type="button"
                                class="card-btn"
                                data-edit="${recipient.id}"
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                class="card-btn delete-btn"
                                data-delete="${recipient.id}"
                            >
                                Delete
                            </button>

                        </div>
                    `;


                    recipientsGrid.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // OPEN MODAL
        // =========================

        function openRecipientModal(
            recipient = null
        ) {

            recipientForm.reset();


            clearErrors();


            editingId =
                null;


            document.getElementById(
                "modalTitle"
            ).textContent =
                "Add Recipient";


            if (recipient) {

                editingId =
                    recipient.id;


                document.getElementById(
                    "modalTitle"
                ).textContent =
                    "Edit Recipient";


                recipientName.value =
                    recipient.name ||
                    recipient.fullName ||
                    "";


                relationship.value =
                    recipient.relationship ||
                    "";


                birthday.value =
                    recipient.birthday ||
                    "";


                gender.value =
                    recipient.gender ||
                    "";


                age.value =
                    recipient.age ||
                    "";


                interests.value =
                    getInterestList(
                        recipient
                    ).join(", ");


                recipientNotes.value =
                    recipient.notes ||
                    "";

            }


            recipientModal.classList.add(
                "show"
            );

        }


        function closeRecipientModal() {

            recipientModal.classList.remove(
                "show"
            );

        }


        // =========================
        // VALIDATION
        // =========================

        function clearErrors() {

            document.getElementById(
                "nameError"
            ).textContent =
                "";


            document.getElementById(
                "relationshipError"
            ).textContent =
                "";

        }


        // =========================
        // SAVE RECIPIENT
        // =========================

        recipientForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                clearErrors();


                const name =
                    recipientName.value
                        .trim();


                const relation =
                    relationship.value;


                let valid =
                    true;


                if (
                    name.length < 2
                ) {

                    document.getElementById(
                        "nameError"
                    ).textContent =
                        "Please enter a recipient name.";


                    valid =
                        false;

                }


                if (!relation) {

                    document.getElementById(
                        "relationshipError"
                    ).textContent =
                        "Please select a relationship.";


                    valid =
                        false;

                }


                if (!valid) {
                    return;
                }


                const interestArray =
                    interests.value
                        .split(",")
                        .map(
                            item =>
                                item.trim()
                        )
                        .filter(Boolean);


                const recipientData = {

                    name:
                        name,

                    fullName:
                        name,

                    relationship:
                        relation,

                    birthday:
                        birthday.value ||
                        null,

                    gender:
                        gender.value ||
                        null,

                    age:
                        Number(
                            age.value
                        ) || null,

                    interests:
                        interestArray,

                    notes:
                        recipientNotes.value
                            .trim(),

                    customerId:
                        currentCustomer.id,

                    customerEmail:
                        currentCustomer.email,

                    updatedAt:
                        new Date()
                            .toISOString()

                };


                const recipients =
                    getRecipients();


                if (editingId) {

                    const index =
                        recipients.findIndex(
                            recipient =>
                                String(
                                    recipient.id
                                ) ===
                                String(
                                    editingId
                                )
                        );


                    if (
                        index !== -1
                    ) {

                        recipients[index] = {

                            ...recipients[index],

                            ...recipientData

                        };
                        delete recipients[index].budget;
                        delete recipients[index].giftBudget;

                    }

                } else {

                    recipientData.id =
                        "REC-" +
                        Date.now();


                    recipientData.createdAt =
                        new Date()
                            .toISOString();


                    recipients.push(
                        recipientData
                    );

                }


                saveRecipients(
                    recipients
                );


                closeRecipientModal();


                renderRecipients();


                showToast(
                    editingId
                        ? "Recipient updated."
                        : "Recipient added."
                );

            }
        );


        // =========================
        // CARD ACTIONS
        // =========================

        recipientsGrid.addEventListener(
            "click",
            function (event) {

                const editBtn =
                    event.target.closest(
                        "[data-edit]"
                    );


                const deleteBtn =
                    event.target.closest(
                        "[data-delete]"
                    );


                const reminderBtn =
                    event.target.closest(
                        "[data-reminder]"
                    );


                const recipients =
                    getRecipients();


                if (editBtn) {

                    const recipient =
                        recipients.find(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    editBtn.dataset.edit
                                )
                        );


                    if (
                        recipient &&
                        belongsToCustomer(
                            recipient
                        )
                    ) {

                        openRecipientModal(
                            recipient
                        );

                    }


                    return;

                }


                if (deleteBtn) {

                    deletingId =
                        deleteBtn.dataset.delete;


                    deleteModal.classList.add(
                        "show"
                    );


                    return;

                }


                if (reminderBtn) {

                    const recipient =
                        recipients.find(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    reminderBtn.dataset.reminder
                                )
                        );


                    if (!recipient) {
                        return;
                    }


                    window.location.href =
                        "customer-reminders.html?action=add&recipientId=" +
                        encodeURIComponent(
                            recipient.id
                        );

                }

            }
        );


        // =========================
        // DELETE
        // =========================

        document.getElementById(
            "confirmDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                if (!deletingId) {
                    return;
                }


                let recipients =
                    getRecipients();


                recipients =
                    recipients.filter(
                        recipient =>
                            String(
                                recipient.id
                            ) !==
                            String(
                                deletingId
                            )
                    );


                saveRecipients(
                    recipients
                );


                deletingId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );


                renderRecipients();


                showToast(
                    "Recipient deleted."
                );

            }
        );


        document.getElementById(
            "cancelDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                deletingId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

            }
        );


        // =========================
        // BUTTONS
        // =========================

        document.getElementById(
            "addRecipientBtn"
        ).addEventListener(
            "click",
            function () {

                openRecipientModal();

            }
        );


        document.getElementById(
            "emptyAddRecipientBtn"
        ).addEventListener(
            "click",
            function () {

                openRecipientModal();

            }
        );


        document.getElementById(
            "closeRecipientModal"
        ).addEventListener(
            "click",
            closeRecipientModal
        );


        document.getElementById(
            "cancelRecipientBtn"
        ).addEventListener(
            "click",
            closeRecipientModal
        );


        recipientModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    recipientModal
                ) {

                    closeRecipientModal();

                }

            }
        );


        deleteModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    deleteModal
                ) {

                    deletingId =
                        null;


                    deleteModal.classList.remove(
                        "show"
                    );

                }

            }
        );


        // =========================
        // SEARCH / FILTER
        // =========================

        recipientSearch.addEventListener(
            "input",
            () => { recipientPage = 1; renderRecipients(); }
        );


        relationshipFilter.addEventListener(
            "change",
            () => { recipientPage = 1; renderRecipients(); }
        );


        // =========================
        // TOAST
        // =========================

        const toast =
            document.getElementById(
                "toast"
            );


        let toastTimer;


        function showToast(message) {

            clearTimeout(
                toastTimer
            );


            toast.textContent =
                message;


            toast.classList.add(
                "show"
            );


            toastTimer =
                setTimeout(
                    function () {

                        toast.classList.remove(
                            "show"
                        );

                    },
                    2200
                );

        }


        // =========================
        // INITIAL
        // =========================

        renderRecipients();

    }
);

;(()=>{function init(){document.body.classList.add('personal-recipients');document.querySelector('.stats-grid').hidden=true;document.querySelector('.recipients-hero p').textContent='Keep the people you love close and make every occasion special.';document.getElementById('addRecipientBtn').textContent='+ Add Recipient';const back=document.createElement('a');back.href='customer-how-it-works.html';back.textContent='← Back';back.className='recipient-back';document.querySelector('.recipients-hero').before(back);
const empty=document.getElementById('emptyState');empty.querySelector('h2').textContent='Add Someone Special';empty.querySelector('p').textContent='Save the people you care about to discover thoughtful gifts and never miss their special occasions.';document.getElementById('emptyAddRecipientBtn').textContent='+ Add Your First Recipient';
const modal=document.getElementById('recipientModal'),card=modal.querySelector('.modal-card'),form=document.getElementById('recipientForm'),footer=form.querySelector('.modal-actions');card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-labelledby','modalTitle');const body=document.createElement('div');body.className='recipient-modal-body';while(form.firstChild)body.append(form.firstChild);form.append(body,footer);const details=document.createElement('details');details.className='recipient-personalize';const summary=document.createElement('summary');summary.textContent='Personalize Gift Suggestions';details.append(summary);const help=document.createElement('p');help.textContent="Help Élora recommend gifts they'll truly love.";details.append(help);for(const id of ['gender','age','interests','recipientNotes'])details.append(document.getElementById(id).closest('.form-group'));body.append(details);
const input=document.getElementById('interests');input.hidden=true;const chips=document.createElement('div');chips.className='interest-chips';input.after(chips);const custom=document.createElement('input');custom.placeholder='Add an interest and press Enter';custom.setAttribute('aria-label','Custom interest');chips.after(custom);const options=['Flowers','Coffee','Books','Skincare','Fashion','Sports','Photography','Art','Handmade','Chocolate','Perfume','Technology'];function draw(){const selected=input.value.split(',').map(v=>v.trim()).filter(Boolean);chips.replaceChildren();for(const label of new Set([...options,...selected])){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(selected.includes(label)));b.onclick=()=>{input.value=(selected.includes(label)?selected.filter(v=>v!==label):[...selected,label]).join(', ');draw()};chips.append(b)}}custom.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const value=custom.value.trim().replaceAll(',',' ');if(value){input.value=[input.value,value].filter(Boolean).join(', ');custom.value='';draw()}}});
document.getElementById('recipientName').placeholder='Enter their name';document.querySelector('label[for="birthday"]').textContent='Birthday (optional)';document.getElementById('birthday').lang='en';document.getElementById('recipientNotes').placeholder='Favorite colors, hobbies, gift ideas, or anything worth remembering...';const birthday=document.getElementById('birthday'),age=document.getElementById('age');function syncAge(){if(!birthday.value){age.readOnly=false;return}const date=new Date(birthday.value+'T00:00:00'),now=new Date();let years=now.getFullYear()-date.getFullYear();if(now.getMonth()<date.getMonth()||(now.getMonth()===date.getMonth()&&now.getDate()<date.getDate()))years--;if(years>=0){age.value=years;age.readOnly=true}}birthday.addEventListener('change',syncAge);
document.getElementById('closeRecipientModal').setAttribute('aria-label','Close recipient');let trigger;new MutationObserver(()=>{if(modal.classList.contains('show')){trigger=document.activeElement;details.open=false;draw();syncAge();body.scrollTop=0;if(document.getElementById('modalTitle').textContent.trim()==='Add Recipient')document.getElementById('modalTitle').textContent='Add Someone Special';document.getElementById('recipientName').focus()}else trigger?.focus()}).observe(modal,{attributes:true,attributeFilter:['class']});modal.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('closeRecipientModal').click();if(e.key==='Tab'){const a=[...modal.querySelectorAll('button,input,select,textarea,summary,a')].filter(x=>!x.disabled&&x.getClientRects().length);if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus()}}});
function decorate(){document.querySelectorAll('.recipient-card:not([data-polished])').forEach(c=>{c.dataset.polished='true';const menu=document.createElement('details');menu.className='recipient-menu';const label=document.createElement('summary');label.textContent='•••';label.setAttribute('aria-label','Recipient actions');menu.append(label);for(const b of c.querySelectorAll('[data-edit],[data-delete]'))menu.append(b);c.prepend(menu);const tags=c.querySelector('.interests');const list=tags.textContent.trim().split(',').map(x=>x.trim()).filter(Boolean);tags.replaceChildren();list.slice(0,3).forEach(t=>{const el=document.createElement('span');el.textContent=t;tags.append(el)});if(list.length>3)tags.append(' +'+(list.length-3)+' more')})}new MutationObserver(decorate).observe(document.getElementById('recipientsGrid'),{childList:true});decorate();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();

;(()=>{function refine(){const toolbar=document.querySelector('.toolbar');toolbar.querySelector('h2')?.remove();toolbar.append(document.getElementById('addRecipientBtn'));document.getElementById('recipientSearch').placeholder='Search by name…';document.getElementById('recipientSearch').setAttribute('aria-label','Search recipients by name');document.getElementById('relationshipFilter').setAttribute('aria-label','Filter by relationship');document.querySelector('.recipients-hero .section-label').hidden=true;document.querySelector('#emptyState h2').textContent='Your favorite people, all in one place.';document.getElementById('emptyAddRecipientBtn').textContent='Add First Recipient';
function cards(){document.querySelectorAll('.recipient-card:not([data-reference])').forEach(c=>{c.dataset.reference='true';const head=document.createElement('div');head.className='person-heading';const text=document.createElement('div');text.append(c.querySelector('h3'),c.querySelector('.relationship'));head.append(c.querySelector('.recipient-avatar'),text);c.querySelector('.recipient-menu').after(head);const date=c.dataset.birthday;if(date){const birth=new Date(date+'T00:00:00'),now=new Date();now.setHours(0,0,0,0);let next=new Date(now.getFullYear(),birth.getMonth(),birth.getDate());if(next<now)next.setFullYear(next.getFullYear()+1);const days=Math.round((Date.UTC(next.getFullYear(),next.getMonth(),next.getDate())-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);if(Number.isFinite(days)){const badge=document.createElement('span');badge.className='birthday-countdown';badge.textContent=days===0?'Today':days+' days left';c.querySelector('.recipient-info').append(badge)}}else c.querySelector('.recipient-info').hidden=true;const interests=c.querySelector('.interests');if(interests.textContent.includes('No interests saved')){interests.replaceChildren();const b=document.createElement('button');b.type='button';b.textContent='+ Add interests';b.className='add-interests';b.onclick=()=>c.querySelector('[data-edit]').click();interests.append(b)}c.querySelector('.details-btn').insertAdjacentHTML('afterbegin','<i class="fa-solid fa-gift" aria-hidden="true"></i> ');c.querySelector('[data-reminder]').insertAdjacentHTML('afterbegin','<i class="fa-regular fa-bell" aria-hidden="true"></i> ')});}new MutationObserver(cards).observe(document.getElementById('recipientsGrid'),{childList:true});cards();}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refine);else refine()})();
