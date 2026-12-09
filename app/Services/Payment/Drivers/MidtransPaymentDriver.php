<?php
// app/Services/Payment/Drivers/MidtransPaymentDriver.php

namespace App\Services\Payment\Drivers;

use App\Models\Order;
use App\Services\Payment\PaymentGatewayDriver;
use App\Services\Payment\PaymentSessionResult;
use App\Services\Payment\WebhookOutcome;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class MidtransPaymentDriver implements PaymentGatewayDriver
{
    public function createPayment(Order $order): PaymentSessionResult
    {
        $serverKey = (string) config('payment.midtrans.server_key');
        if ($serverKey === '') {
            throw new RuntimeException('MIDTRANS_SERVER_KEY belum dikonfigurasi.');
        }

        $snapUrl = (string) config('payment.midtrans.snap_url');
        $order->loadMissing('items');

        $itemDetails = [];
        $calculatedGrossAmount = 0;

        foreach ($order->items as $item) {
            $unitPrice = (int) $item->unit_price;
            $qty = (int) $item->quantity;

            if ($qty <= 0) {
                continue;
            }

            $label = $item->variant_label
                ? "{$item->product_name} ({$item->variant_label})"
                : (string) $item->product_name;

            $itemDetails[] = [
                'id' => $item->product_variant_id
                    ? "VAR-{$item->product_variant_id}"
                    : "PROD-{$item->product_id}",
                'price' => $unitPrice,
                'quantity' => $qty,
                'name' => mb_substr($label, 0, 50),
            ];

            $calculatedGrossAmount += $unitPrice * $qty;
        }

        $shippingCost = (int) ($order->shipping_cost ?? 0);
        if ($shippingCost > 0) {
            $itemDetails[] = [
                'id' => 'SHIPPING',
                'price' => $shippingCost,
                'quantity' => 1,
                'name' => 'Ongkos Kirim',
            ];
            $calculatedGrossAmount += $shippingCost;
        }

        $grossAmount = !empty($itemDetails)
            ? $calculatedGrossAmount
            : (int) $order->total_amount;

        $payload = [
            'transaction_details' => [
                'order_id' => $order->order_code,
                'gross_amount' => $grossAmount,
            ],
            'item_details' => $itemDetails,
            'customer_details' => [
                'first_name' => $order->customer_name,
                'email' => $order->customer_email,
                'phone' => $order->customer_phone,
                'shipping_address' => [
                    'first_name' => $order->customer_name,
                    'email' => $order->customer_email,
                    'phone' => $order->customer_phone,
                    'address' => mb_substr((string) $order->shipping_address, 0, 200),
                    'city' => mb_substr((string) $order->shipping_city, 0, 100),
                    'postal_code' => (string) ($order->shipping_postal_code ?? ''),
                ],
            ],
        ];

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->post($snapUrl, $payload);

        if ($response->failed()) {
            throw new RuntimeException('Gagal membuat transaksi Midtrans: ' . $response->body());
        }

        $data = $response->json();
        $snapToken = $data['token'] ?? null;
        $redirectUrl = $data['redirect_url'] ?? route('order-track', ['token' => $order->tracking_token]);

        return new PaymentSessionResult(
            driver: 'midtrans',
            reference: $snapToken,
            tokenOrUrl: $snapToken,
            redirectUrl: $redirectUrl,
            isMock: false,
        );
    }

    public function parseWebhook(Request $request): WebhookOutcome
    {
        $secretKey = (string) config('payment.midtrans.secret_key');
        $orderCode = (string) $request->input('order_id');
        $statusCode = (string) $request->input('status_code');
        $grossAmount = (string) $request->input('gross_amount');
        $signatureKey = (string) $request->input('signature_key');

        $expectedSignature = hash('sha512', $orderCode . $statusCode . $grossAmount . $secretKey);
        if ($secretKey === '' || !hash_equals($expectedSignature, $signatureKey)) {
            throw new AccessDeniedHttpException('Signature Midtrans tidak valid.');
        }

        $txStatus = (string) $request->input('transaction_status');
        $fraudStatus = (string) $request->input('fraud_status');

        $isPaid = ($txStatus === 'capture' && $fraudStatus === 'accept')
            || $txStatus === 'settlement';
        $isFailed = in_array($txStatus, ['cancel', 'deny', 'expire'], true);

        $outcome = $isPaid ? 'paid' : ($isFailed ? 'failed' : 'pending');

        $paymentType = $request->input('payment_type');

        return new WebhookOutcome(
            orderCode: $orderCode,
            outcome: $outcome,
            transactionId: $request->input('transaction_id'),
            paymentMathod: is_string($paymentType) && $paymentType !== '' ? $paymentType : null,
        );
    }
}