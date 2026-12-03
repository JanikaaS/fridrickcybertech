
    // Mock board risk-line selection animation
    (function initRiskLines() {
      var lines = document.querySelectorAll('[data-page="decision-defense"] .risk-line');
      var detail = document.getElementById('risk-detail');
      if (!lines.length || !detail) return;

      var riskData = {
        identity: 'Approve the privileged access remediation owner and target date; validate that just-in-time access and MFA are enforced before budget release.',
        supplier: 'Approve the critical supplier risk owner and SLA review date; confirm third-party attestation and exit planning before onboarding next tier.',
        recovery: 'Approve the disaster recovery drill schedule and recovery-time objectives; validate backup integrity testing before the next board review.',
        governance: 'Approve the data governance policy owner and classification review date; confirm customer data mapping and retention controls.'
      };

      lines.forEach(function (line) {
        line.addEventListener('click', function () {
          lines.forEach(function (l) {
            l.classList.remove('selected');
            l.style.opacity = '0.5';
          });
          line.classList.add('selected');
          line.style.opacity = '1';
          line.style.transform = 'translateX(6px)';
          detail.textContent = riskData[line.dataset.risk] || detail.textContent;
          detail.style.color = 'var(--white)';
          setTimeout(function () { line.style.transform = 'translateX(0)'; }, 300);
        });
      });
    })();
  