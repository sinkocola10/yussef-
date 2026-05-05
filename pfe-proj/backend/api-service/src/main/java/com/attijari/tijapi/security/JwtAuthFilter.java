package com.attijari.tijapi.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

/**
 * هذا الملف يعمل مثل "حارس البنك" الذي يقف على الباب.
 * وظيفته فحص "البطاقة السحرية" (التوكن) لكل شخص يريد الدخول والتأكد من هويته وصلاحياته.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    public JwtAuthFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    /**
     * هذه الدالة تعمل مع كل طلب يدخل للبنك.
     */
    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain) throws ServletException, IOException {
        // 1. نبحث عن "البطاقة" في رأس الطلب (Authorization Header)
        String authHeader = request.getHeader("Authorization");
        
        // إذا لم نجد بطاقة أو كانت تبدأ بشكل خاطئ، نتركه يمر (لكن بدون صلاحيات)
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }
        
        // 2. نستخرج البطاقة نفسها (نحذف كلمة Bearer)
        String token = authHeader.substring(7);
        
        // 3. نطلب من "خبير البطاقات" (JwtUtil) التأكد هل هي حقيقية أم مزورة
        if (!jwtUtil.validateToken(token)) {
            filterChain.doFilter(request, response);
            return;
        }
        
        // 4. إذا كانت حقيقية، نقرأ المعلومات المكتوبة بداخلها (الاسم، الدور الوظيفي)
        Claims claims = jwtUtil.parseToken(token);
        String authenticator = claims.get("authenticator", String.class);
        String role = claims.get("role", String.class);
        
        // 5. نحدد ما هي الأبواب التي يمكن لهذا الشخص فتحها (الرتب أو الصلاحيات)
        java.util.List<org.springframework.security.core.GrantedAuthority> authorities = new java.util.ArrayList<>();
        if (java.util.List.of("SUPER_ADMIN", "CHEF_AGENCE", "CHARGE", "FRONT_OFFICE").contains(role)) {
            // إذا كان مديراً أو موظفاً كبيراً، نعطيه رتبة ADMIN ورتبته الخاصة
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
            authorities.add(new SimpleGrantedAuthority("ROLE_" + role));
        } else {
            // إذا كان مستخدماً عادياً، نعطيه رتبة USER فقط
            authorities.add(new SimpleGrantedAuthority("ROLE_" + role));
        }
        
        // 6. نصنع "بطاقة تعريف داخلية" ليعرف النظام من هذا الشخص طوال فترة تواجده
        UserDetails userDetails = User.builder()
                .username(authenticator)
                .password("")
                .authorities(authorities)
                .build();
        
        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        
        // 7. نخبر النظام: "لقد تأكدنا من هذا الشخص، عامله بحسب رتبته"
        SecurityContextHolder.getContext().setAuthentication(authentication);
        
        // نتركه يكمل طريقه لداخل النظام
        filterChain.doFilter(request, response);
    }
}
