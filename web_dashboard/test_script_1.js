
      const ctxUsage = document.getElementById('usageChart').getContext('2d');
      new Chart(ctxUsage, {
        type: 'bar',
        data: {
          labels: ['自律房', '每日任務', '健康同步', '專題發表', '社群互動'],
          datasets: [{
            label: '本週活躍次數',
            data: [4500, 8200, 3100, 1200, 5600],
            backgroundColor: 'rgba(124, 106, 230, 0.7)',
            borderColor: 'rgba(124, 106, 230, 1)',
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });

      const ctxEconomy = document.getElementById('economyChart').getContext('2d');
      new Chart(ctxEconomy, {
        type: 'line',
        data: {
          labels: ['週一', '週二', '週三', '週四', '週五', '週六', '週日'],
          datasets: [{
            label: '每日兌換消耗 (幣)',
            data: [1200, 1900, 1500, 2200, 2800, 4100, 3900],
            fill: true,
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            borderColor: 'rgba(34, 197, 94, 1)',
            tension: 0.4,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    
