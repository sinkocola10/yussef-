package com.attijari.tijauth.security;

import com.attijari.tijauth.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

// هذا الكلاس هو "صانع المفاتيح" في نظامنا
// وظيفته صنع مفاتيح (Tokens) للمستخدمين، والتأكد من أنها أصلية وغير مزورة
@Component
public class JwtUtil {

    private final JwtProperties properties;
    // هذا هو الختم السري الذي نختم به كل مفتاح لنعرف أنه من صنعنا
    private final SecretKey key;

    // عندما يشتغل البرنامج، نقوم بتجهيز الختم السري
    public JwtUtil(JwtProperties properties) {
        this.properties = properties;
        this.key = Keys.hmacShaKeyFor(properties.getSecret().getBytes(StandardCharsets.UTF_8));
    }

    // هذه الدالة تصنع المفتاح الجديد للمستخدم
    public String generateToken(Long userId, String authenticator, String role) {
        Date now = new Date(); // نسجل وقت صنع المفتاح
        // نحدد متى تنتهي صلاحية المفتاح (مثلاً بعد يوم واحد)
        Date expiry = new Date(now.getTime() + properties.getExpirationMs());
        
        // نصنع المفتاح ونضع فيه:
        return Jwts.builder()
                .subject(String.valueOf(userId)) // رقم تعريف المستخدم
                .claim("authenticator", authenticator) // اسمه
                .claim("role", role) // وظيفته (هل هو مستخدم عادي أم مدير؟)
                .issuedAt(now) // تاريخ الصنع
                .expiration(expiry) // تاريخ انتهاء الصلاحية
                .signWith(key) // وأخيراً، نضع ختمنا السري عليه
                .compact(); // نجمعه ككلمة واحدة طويلة
    }

    // هذه الدالة تقرأ ما بداخل المفتاح
    public Claims parseToken(String token) {
        // نستخدم ختمنا السري لفتح المفتاح وقراءة المعلومات التي بداخله
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // هذه الدالة تفحص المفتاح لتعرف إذا كان سليماً أم لا
    public boolean validateToken(String token) {
        try {
            // نحاول قراءة المفتاح
            parseToken(token);
            // إذا قرأناه بدون مشاكل، فهذا يعني أن المفتاح صحيح ومقبول
            return true;
        } catch (Exception e) {
            // إذا واجهنا أي مشكلة (المفتاح مزور أو منتهي الصلاحية)، نرفضه
            return false;
        }
    }

    // هذه الدالة تخبرنا كم هي مدة صلاحية المفتاح
    public long getExpirationMs() {
        return properties.getExpirationMs();
    }
}
