/* eslint-disable @next/next/no-img-element */
"use client";

import { CreditCard, Check, QrCode, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
    useLazyGetPackageListQuery,
    useMakePaymentMutation
} from "@/store/admin/package";
import Loading from "@/components/common/Loading";

export default function BillingInfo({ user, statusColor }) {
    const [selectedPackage, setSelectedPackage] = useState(null);
    const [qrPackage, setQrPackage] = useState(null);
    const [transactionNumbers, setTransactionNumbers] = useState({});

    const [triggerList, { data: packageList, isLoading }] =
        useLazyGetPackageListQuery();

    const [MakePayment, { isLoading: isPaying }] =
        useMakePaymentMutation();

    useEffect(() => {
        triggerList();
    }, [triggerList]);

    // Close popup when pressing Escape
    useEffect(() => {
        if (!qrPackage) return;

        const handleEscape = (e) => {
            if (e.key === "Escape") {
                setQrPackage(null);
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [qrPackage]);

    const handlePayment = () => {
        if (!selectedPackage || isPaying) return;

        MakePayment({
            packageId: selectedPackage.id
        })
            .unwrap()
            .then((res) => {
                if (res?.success && res?.data?.gatewayUrl) {
                    window.location.href = res.data.gatewayUrl;
                }
            })
            .catch((error) => {
                console.error("Payment failed:", error);
            });
    };

    const packages = packageList?.dataSource || [];

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md">

            {/* Billing Header */}
            <div className="flex flex-col gap-3 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-sm">
                        <CreditCard size={18} />
                    </div>

                    <div>
                        <h2 className="text-base font-bold tracking-tight text-gray-800">
                            Billing Information
                        </h2>

                        <p className="text-xs text-gray-400">
                            Subscription & payment details
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:ml-auto">
                    {user?.billing_status && (
                        <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${statusColor}`}
                        >
                            {user.billing_status}
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={handlePayment}
                        disabled={!selectedPackage || isPaying}
                        className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                            selectedPackage && !isPaying
                                ? "cursor-pointer bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm hover:from-emerald-600 hover:to-teal-700"
                                : "cursor-not-allowed bg-gray-100 text-gray-400"
                        }`}
                    >
                        {isPaying ? "Processing..." : "Continue to Payment"}
                    </button>
                </div>
            </div>

            {/* Package List */}
            {isLoading ? (
                <div className="flex justify-center py-10">
                    <Loading />
                </div>
            ) : (
                <div className="p-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {packages.map((pkg) => {
                            const isSelected =
                                selectedPackage?.id === pkg.id;

                            const isActive = pkg.status === "active";

                            return (
                                <div
                                    key={pkg.id}
                                    onClick={() => {
                                        if (isActive) {
                                            setSelectedPackage(pkg);
                                        }
                                    }}
                                    className={`relative rounded-2xl border-2 p-5 transition-all duration-200 ${
                                        !isActive
                                            ? "cursor-not-allowed border-gray-200 bg-gray-50"
                                            : isSelected
                                              ? "cursor-pointer border-emerald-500 bg-emerald-50/50 shadow-md shadow-emerald-100"
                                              : "cursor-pointer border-gray-200 bg-white hover:border-emerald-300 hover:shadow-md"
                                    }`}
                                >
                                    {/* Selected Icon */}
                                    {isSelected && (
                                        <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                                            <Check
                                                size={14}
                                                strokeWidth={3}
                                            />
                                        </div>
                                    )}

                                    {/* Package Name */}
                                    <h3 className="mb-3 pr-7 text-lg font-bold text-gray-800">
                                        {pkg.packageName}
                                    </h3>

                                    {/* Price in BDT */}
                                    <div className="mb-3 flex flex-wrap items-baseline gap-1">
                                        <span className="text-3xl font-bold text-emerald-600">
                                            ৳{Number(pkg.price).toLocaleString(
                                                "en-BD",
                                                {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                }
                                            )}
                                        </span>

                                        <span className="text-sm text-gray-400">
                                            / {pkg.numberOfMonth}{" "}
                                            {pkg.numberOfMonth > 1
                                                ? "months"
                                                : "month"}
                                        </span>
                                    </div>

                                    {/* Availability */}
                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                            isActive
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-red-100 text-red-700"
                                        }`}
                                    >
                                        {isActive
                                            ? "Available"
                                            : "Unavailable"}
                                    </span>

                                    {/* QR Code Button */}
                                    {pkg.shortNote && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setQrPackage(pkg);
                                            }}
                                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                                        >
                                            <QrCode size={18} />
                                            View QR Code
                                        </button>
                                    )}
                                    {/* bKash Transaction Number */}
<div
    className="mt-4"
    onClick={(e) => e.stopPropagation()}
>
    <label
        htmlFor={`transaction-${pkg.id}`}
        className="mb-2 block text-sm font-semibold text-gray-700"
    >
        bKash Transaction No.
    </label>

    <input
        id={`transaction-${pkg.id}`}
        type="text"
        placeholder="Enter bKash Transaction No."
        value={transactionNumbers[pkg.id] || ""}
        onChange={(e) =>
            setTransactionNumbers((prev) => ({
                ...prev,
                [pkg.id]: e.target.value
            }))
        }
        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
    />
</div>
                                </div>
                            );
                        })}
                    </div>

                    {packages.length === 0 && (
                        <p className="py-8 text-center text-sm text-gray-400">
                            No packages available
                        </p>
                    )}
                </div>
            )}

            {/* QR Code Popup */}
            {qrPackage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setQrPackage(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="qr-popup-title"
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        {/* Close Icon */}
                        <button
                            type="button"
                            onClick={() => setQrPackage(null)}
                            aria-label="Close QR code"
                            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200"
                        >
                            <X size={18} />
                        </button>

                        {/* Popup Header */}
                        <div className="mb-4 text-center">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                                <QrCode size={24} />
                            </div>

                            <h2
                                id="qr-popup-title"
                                className="text-xl font-bold text-gray-800"
                            >
                                Payment QR Code
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {qrPackage.packageName}
                            </p>

                            <p className="mt-2 text-3xl font-bold text-emerald-600">
                                ৳{Number(qrPackage.price).toLocaleString(
                                    "en-BD",
                                    {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    }
                                )}
                            </p>
                        </div>

                        {/* Full QR Image */}
                        <img
                            src={qrPackage.shortNote}
                            alt={`${qrPackage.packageName} payment QR`}
                            className="mx-auto max-h-[45vh] w-full object-contain"
                        />

                        <p className="mt-3 text-center text-sm text-gray-500">
                            Scan the QR code to make your payment.
                        </p>

                        {/* Close Button */}
                        <button
                            type="button"
                            onClick={() => setQrPackage(null)}
                            className="mt-4 w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}