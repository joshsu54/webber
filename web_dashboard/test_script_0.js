
      // Tab Switching Logic
      function switchTab(tabId, element) {
        // Update sidebar active state
        document.querySelectorAll('.sidebar .nav a').forEach(a => a.classList.remove('active'));
        element.classList.add('active');
        
        // Hide all tabs, show selected tab
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
      }

      // The targeted color logic handles the initialization below.

      
      // Targeted Color Selection Logic
      let currentTarget = document.getElementById('adminPlanet');
      let currentTargetId = 'planet';

      function selectTarget(element, targetId) {
        document.querySelectorAll('.planet-target, .mission-satellite').forEach(el => el.classList.remove('active'));
        element.classList.add('active');
        currentTarget = element;
        currentTargetId = targetId;
        
        const colors = JSON.parse(localStorage.getItem('nudgeColors') || '{}');
        if (colors[targetId]) {
          document.getElementById('planetColor').value = colors[targetId];
        }
      }

      function applyColorToTarget(colorCode) {
        const colors = JSON.parse(localStorage.getItem('nudgeColors') || '{}');
        colors[currentTargetId] = colorCode;
        localStorage.setItem('nudgeColors', JSON.stringify(colors));

        if (currentTargetId === 'planet') {
          currentTarget.style.background = `radial-gradient(circle at 38% 28%, ${colorCode}44, transparent 30%), linear-gradient(145deg, #0a0f25, ${colorCode})`;
          currentTarget.style.boxShadow = `inset 0 0 40px ${colorCode}66, 0 0 20px ${colorCode}33`;
        } else {
          currentTarget.style.background = colorCode;
          currentTarget.style.boxShadow = `0 0 15px ${colorCode}`;
        }
      }

      // Initialize targeted colors on load
      document.addEventListener('DOMContentLoaded', () => {
        const colors = JSON.parse(localStorage.getItem('nudgeColors') || '{}');
        if (colors['planet']) {
          document.getElementById('planetColor').value = colors['planet'];
          const p = document.getElementById('adminPlanet');
          p.style.background = `radial-gradient(circle at 38% 28%, ${colors['planet']}44, transparent 30%), linear-gradient(145deg, #0a0f25, ${colors['planet']})`;
          p.style.boxShadow = `inset 0 0 40px ${colors['planet']}66, 0 0 20px ${colors['planet']}33`;
        }
        ['sat1', 'sat2', 'sat3'].forEach(satId => {
          if (colors[satId]) {
            const sat = document.querySelector(`.mission-satellite.${satId.replace('sat', 's')}`);
            if (sat) {
              sat.style.background = colors[satId];
              sat.style.boxShadow = `0 0 15px ${colors[satId]}`;
            }
          }
        });
        
        // Initialize Flatpickr
        flatpickr("#discountStart", { enableTime: true, dateFormat: "Y-m-d H:i", time_24hr: true });
        flatpickr("#discountEnd", { enableTime: true, dateFormat: "Y-m-d H:i", time_24hr: true });
        flatpickr("#shopItemStart", { enableTime: true, dateFormat: "Y-m-d H:i", time_24hr: true });
        flatpickr("#shopItemEnd", { enableTime: true, dateFormat: "Y-m-d H:i", time_24hr: true });
      });

      function calculateDiscount() {
        const itemSelect = document.getElementById('discountItem');
        const percentInput = document.getElementById('discountPercent').value;
        const resultInput = document.getElementById('discountResult');
        
        if (!itemSelect.value || !percentInput) {
          resultInput.value = '';
          return;
        }
        
        let originalPrice = 120;
        if (itemSelect.value === '星際探險家') originalPrice = 150;
        
        let percent = parseFloat(percentInput);
        if (percent > 10 && percent < 100) percent = percent / 100;
        else if (percent > 0 && percent <= 10) percent = percent / 10;
        
        const finalPrice = Math.round(originalPrice * percent);
        resultInput.value = finalPrice + ' 幣';
      }

      // Planet CRUD Logic
      

      let satCount = 3;
      function addSatellite() {
        const orbits = ['orbit1', 'orbit2', 'orbit3'];
        const randomOrbit = document.getElementById(orbits[Math.floor(Math.random() * orbits.length)]);
        const sat = document.createElement('div');
        satCount++;
        const satId = 'sat' + satCount;
        sat.className = 'mission-satellite s' + (satCount > 12 ? Math.floor(Math.random()*12+1) : satCount) + ' ' + satId;
        sat.setAttribute('onclick', `selectTarget(this, '${satId}')`);
        randomOrbit.appendChild(sat);
      }

      function removeSatellite() {
        const orbits = ['orbit1', 'orbit2', 'orbit3'];
        for (let i = 0; i < orbits.length; i++) {
          const orbit = document.getElementById(orbits[i]);
          if (orbit.lastElementChild) {
            orbit.removeChild(orbit.lastElementChild);
            break;
          }
        }
      }

      // Image Upload (Base64) & Mock Save Logic
      let currentBase64Image = null;

      function previewImage(event) {
        const file = event.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = function(e) {
            currentBase64Image = e.target.result;
            const img = document.getElementById('imagePreview');
            img.src = currentBase64Image;
            img.style.display = 'block';
            document.getElementById('previewPlaceholder').style.display = 'none';
          }
          reader.readAsDataURL(file);
        }
      }

      function toggleAdminDays() {
        const type = document.getElementById('shopItemType').value;
        const timeContainer = document.getElementById('adminTimeGroup');
        if (type === 'limited' || type === 'event_character') {
          timeContainer.style.display = 'flex';
        } else {
          timeContainer.style.display = 'none';
        }
      }

      async function fetchAdminActiveItems() {
        if (typeof db !== 'undefined' && db) {
          try {
            const querySnapshot = await db.collection("shop_items").get();
            const items = [];
            querySnapshot.forEach((doc) => {
              items.push({ id: doc.id, ...doc.data() });
            });
            const tbody = document.getElementById('activeShopTableBody');
            tbody.innerHTML = '';
            
            const currentTime = Math.floor(Date.now() / 1000);
            const activeItems = [];
            
            items.forEach(item => {
              if (item.type === 'permanent' || !item.expires_at) {
                activeItems.push(item);
              } else {
                const startTs = item.start_time || 0;
                const endTs = item.end_time || item.expires_at || 0;
                if (startTs <= currentTime && currentTime <= endTs) {
                  activeItems.push(item);
                }
              }
            });
            
            activeItems.sort((a, b) => (b.created_at || 0) - (a.created_at || 0));
            
            if (activeItems.length === 0) {
              tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--c-text-muted);">目前沒有上架中的商品</td></tr>';
            } else {
              activeItems.forEach(item => {
                let expiresHTML = '';
                if (item.end_time) {
                  const startDate = new Date(item.start_time * 1000).toLocaleString('zh-TW');
                  const endDate = new Date(item.end_time * 1000).toLocaleString('zh-TW');
                  expiresHTML = `<div style="font-size: 0.75rem; color: #3b82f6;">起: ${startDate}</div><div style="font-size: 0.75rem; color: #ef4444;">迄: ${endDate}</div>`;
                } else {
                  expiresHTML = `<span style="color: #22c55e;">常駐</span>`;
                }
                
                let typeText = '常駐商品';
                if (item.type === 'limited') typeText = '限時商品';
                if (item.type === 'event_character') typeText = '活動限定角色';
                
                const imgSrc = (item.image_path.startsWith('data:') || item.image_path.startsWith('http')) 
                  ? item.image_path 
                  : '/' + item.image_path;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                  <td><img src="${imgSrc}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;" /></td>
                  <td><strong>${item.name}</strong></td>
                  <td>${typeText}</td>
                  <td>${item.price}</td>
                  <td>${expiresHTML}</td>
                `;
                tbody.appendChild(tr);
              });
            }
            return;
          } catch (e) {
            console.warn("無法從 Firestore 取得商品", e);
          }
        }

        try {
          const response = await fetch('/active-shop-items');
          const result = await response.json();
          const tbody = document.getElementById('activeShopTableBody');
          tbody.innerHTML = '';
          
          if (result.success && result.items) {
            if (result.items.length === 0) {
              tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--c-text-muted);">目前沒有上架中的商品</td></tr>';
            } else {
              result.items.forEach(item => {
                let expiresHTML = '';
                if (item.end_time) {
                  const startDate = new Date(item.start_time * 1000).toLocaleString('zh-TW');
                  const endDate = new Date(item.end_time * 1000).toLocaleString('zh-TW');
                  expiresHTML = `<div style="font-size: 0.75rem; color: #3b82f6;">起: ${startDate}</div><div style="font-size: 0.75rem; color: #ef4444;">迄: ${endDate}</div>`;
                } else {
                  expiresHTML = `<span style="color: #22c55e;">常駐</span>`;
                }
                
                let typeText = '常駐商品';
                if (item.type === 'limited') typeText = '限時商品';
                if (item.type === 'event_character') typeText = '活動限定角色';
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                  <td><img src="/${item.image_path}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;" /></td>
                  <td><strong>${item.name}</strong></td>
                  <td>${typeText}</td>
                  <td>${item.price}</td>
                  <td>${expiresHTML}</td>
                `;
                tbody.appendChild(tr);
              });
            }
          }
        } catch (error) {
          console.error("無法取得上架商品", error);
        }
      }

      // 載入頁面時自動抓取一次
      document.addEventListener('DOMContentLoaded', fetchAdminActiveItems);

      async function handleShopUpload(event) {
        event.preventDefault();
        
        const fileInput = document.getElementById('shopItemImage');
        if (fileInput.files.length === 0) {
          alert('請先選擇圖片！');
          return;
        }

        const name = document.getElementById('shopItemName').value;
        const type = document.getElementById('shopItemType').value;
        const price = parseInt(document.getElementById('shopItemPrice').value) || 60;
        
        let startTimeTs = null;
        let endTimeTs = null;
        let startTime = '';
        let endTime = '';

        if (type !== 'permanent') {
          startTime = document.getElementById('shopItemStart').value;
          endTime = document.getElementById('shopItemEnd').value;
          if (!startTime || !endTime) {
            alert('限時商品請務必選擇開始與結束時間！');
            return;
          }
          startTimeTs = Math.floor(new Date(startTime).getTime() / 1000);
          endTimeTs = Math.floor(new Date(endTime).getTime() / 1000);
        }

        // 優先使用 Firestore Base64 上架
        if (typeof db !== 'undefined' && db) {
          try {
            const reader = new FileReader();
            reader.onload = async function(e) {
              const base64Data = e.target.result;
              
              const generateLocalUUID = () => {
                return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                  var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                  return v.toString(16);
                });
              };
              
              await db.collection("shop_items").add({
                id: generateLocalUUID(),
                type: type,
                name: name,
                price: price,
                image_path: base64Data, // 直接將 Base64 保存於 image_path
                created_at: Math.floor(Date.now() / 1000),
                start_time: startTimeTs,
                end_time: endTimeTs,
                expires_at: endTimeTs
              });
              
              alert(`商品「${name}」已成功同步至 Firestore 上架！`);
              
              // Mock add to purchase table just for UI effect
              const tbody = document.getElementById('purchaseTableBody');
              const tr = document.createElement('tr');
              tr.innerHTML = `
                <td>#UAdmin</td>
                <td>${name} (測試上架)</td>
                <td>${price}</td>
                <td><span class="status-badge" style="background: rgba(59,130,246,0.1); color: #3b82f6;">上架</span></td>
                <td>剛剛</td>
              `;
              tbody.prepend(tr);
              
              fetchAdminActiveItems();
              event.target.reset();
              document.getElementById('imagePreview').style.display = 'none';
              document.getElementById('previewPlaceholder').style.display = 'block';
              currentBase64Image = null;
              toggleAdminDays();
            };
            reader.readAsDataURL(fileInput.files[0]);
            return; // 成功走 Firestore，結束
          } catch (err) {
            console.warn("Firestore 上傳失敗，嘗試 fallback 走本機 python 伺服器...", err);
          }
        }

        const formData = new FormData();
        formData.append('image', fileInput.files[0]);
        formData.append('name', name);
        formData.append('type', type);
        formData.append('price', price);
        
        if (type !== 'permanent') {
          formData.append('start_time', startTime);
          formData.append('end_time', endTime);
        }

        try {
          const response = await fetch('/upload-shop-item', {
            method: 'POST',
            body: formData
          });
          const result = await response.json();
          
          if (result.success) {
            alert(`商品「${result.item.name}」已成功上架！`);
            
            // Mock add to purchase table just for UI effect
            const tbody = document.getElementById('purchaseTableBody');
            const tr = document.createElement('tr');
            tr.innerHTML = `
              <td>#UAdmin</td>
              <td>${result.item.name} (測試上架)</td>
              <td>${result.item.price}</td>
              <td><span class="status-badge" style="background: rgba(59,130,246,0.1); color: #3b82f6;">上架</span></td>
              <td>剛剛</td>
            `;
            tbody.prepend(tr);
            
            // Refresh active items
            fetchAdminActiveItems();
            
            // Reset form
            event.target.reset();
            document.getElementById('imagePreview').style.display = 'none';
            document.getElementById('previewPlaceholder').style.display = 'block';
            currentBase64Image = null;
            toggleAdminDays(); // Reset days field visibility
          } else {
            alert('上傳失敗：' + result.error);
          }
        } catch (error) {
          alert('伺服器錯誤，請確認後端已啟動。');
          console.error(error);
        }
      }

      function handleDiscount(event) {
        event.preventDefault();
        const item = document.getElementById('discountItem').value;
        const price = document.getElementById('discountResult').value.replace(' 幣', '');
        const start = document.getElementById('discountStart').value;
        const end = document.getElementById('discountEnd').value;
        
        // Mock save to localStorage
        const discountEvent = {
          item: item,
          discountPrice: price,
          startTime: start,
          endTime: end
        };
        localStorage.setItem('nudgeActiveDiscount', JSON.stringify(discountEvent));
        
        alert(`成功設定！「${item}」將於 ${start.replace('T', ' ')} 開始特價 ${price} 自律幣，期限至 ${end.replace('T', ' ')}。`);
        event.target.reset();
      }
    
