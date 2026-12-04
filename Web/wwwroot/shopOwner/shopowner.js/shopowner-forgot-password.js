// No client-side reset tokens or passwords: recovery requires a backend.
document.addEventListener('DOMContentLoaded',function(){
 const form=document.getElementById('forgotPasswordForm'),email=document.getElementById('email'),error=document.getElementById('emailError');
 const request=document.getElementById('requestState'),information=document.getElementById('successState'),button=document.getElementById('submitBtn');
 button.textContent='Check Recovery Options';
 form.addEventListener('submit',function(event){event.preventDefault();error.textContent='';const value=email.value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){error.textContent='Enter a valid email address.';return;}
  // Identical outcome for every valid address; never look up whether it is registered.
  document.getElementById('submittedEmail').textContent=value;request.style.display='none';information.style.display='block';
 });
 document.getElementById('tryAgainBtn').addEventListener('click',function(){information.style.display='none';request.style.display='block';error.textContent='';email.focus();});
});
/* Future service contract: generic POST recovery request, backend-generated random token,
 hashed token storage, short expiry, single-use consumption, rate limiting, actual email
 delivery, server-side password hashing and session revocation. None is simulated here. */
