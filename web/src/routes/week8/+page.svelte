<script lang="ts">
  /* global SubmitEvent, fetch */

  import { mockCatalog } from '../../lib/week8/mockCatalog';

  let productId = $state('notebook');
  let quantity = $state<number | undefined>(1);

  let errorMessage = $state('');

  let successMessage = $state('');
  let isSubmitting = $state(false);

  async function submitOrder(event: SubmitEvent) {
    event.preventDefault();

    if (isSubmitting) {
        return;
    }

    errorMessage = '';
    successMessage = '';

    const product = mockCatalog.find(
        (item) => item.productId === productId
    );

    if (!product) {
        errorMessage = "กรุณาเลือกสินค้าที่ถูกต้อง";
        return;
    }

    if (
      quantity === undefined ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      errorMessage = 'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99';
      return;
    }

    isSubmitting = true;

    try {
        const response = await fetch("/api/week8/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                productId,
                quantity,
            })
        });

        if (!response.ok) {
            if (response.status === 422) {
                errorMessage = "ตรวจสอบสินค้าและจำนวน";
            } else {
                errorMessage = "เซิร์ฟเวอร์เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";
            }

            return;
        }

        const data = await response.json();
 
        successMessage = `สั่งซื้อสำเร็จ
        รหัสคำสั่งซื้อ: ${data.orderId}
        สินค้า: ${data.item.productName}
        ราคาต่อชิ้น: ${data.item.unitPriceSatang / 100} บาท
        จำนวน: ${data.item.quantity} ชิ้น
        ยอดรวม: ${data.totalSatang / 100} บาท
        สถานะคำสั่งซื้อ: ${data.orderStatus}
        สถานะการชำระเงิน: ${data.paymentStatus}`;
        
    } catch {
        errorMessage = "ไม่สามารถรับผลการส่งคำสั่งซื้อได้ กรุณาลองใหม่";
    } finally {
        isSubmitting = false;
    }
  }
</script>

<main>
  <h1>สั่งซื้อสินค้า</h1>

  <form onsubmit={submitOrder} novalidate>
    <label for="product">สินค้า</label>

    <select id="product" bind:value={productId}>
      {#each mockCatalog as item (item.productId)}
        <option value={item.productId}>
          {item.productName}
        </option>
      {/each}
    </select>

    <label for="quantity">จำนวน</label>

    <input
      id="quantity"
      type="number"
      placeholder="ระบุจำนวนสินค้า"
      bind:value={quantity}
    />

    {#if errorMessage}
      <p class="error-message" role="alert">
        {errorMessage}
      </p>
    {/if}

    <button type="submit" disabled={isSubmitting}>
      {isSubmitting ? 'กำลังส่งคำสั่งซื้อ…' : 'ส่งคำสั่งซื้อ'}
    </button>
  </form>
  
  <p class="success-message" role="status">
    {isSubmitting ? "กำลังส่งคำสั่งซื้อ..." : successMessage}
  </p>

</main>

<style>
  main {
    max-width: 450px;
    margin: 40px auto;
    padding: 20px;
  }

  h1 {
    font-size: 24px;
    font-weight: bold;
    margin-bottom: 20px;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 24px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 12px;
  }

  input,
  select {
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 6px;
  }

  button {
    padding: 12px;
    background: #2563eb;
    color: white;
    border-radius: 6px;
    cursor: pointer;
  }

  .error-message {
    color: #dc2626;
    font-size: 14px;
  }

  .success-message {
    color: #15803d;
    margin-top: 16px;
    white-space: pre-line;
  }

</style>