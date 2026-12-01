package com.ecommerce.platform.config;

import com.ecommerce.platform.entity.*;
import com.ecommerce.platform.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() == 0) {
            User admin = new User("Admin Atelier", "admin@shop.com", passwordEncoder.encode("Admin@2026"), Role.ADMIN);
            User customer = new User("Yasmine Bennani", "client@shop.com", passwordEncoder.encode("Client@2026"), Role.CUSTOMER);
            userRepository.saveAll(List.of(admin, customer));
        }

        if (categoryRepository.count() == 0) {
            Category audio = categoryRepository.save(new Category(
                    "Audio & Hi-Fi",
                    "audio-hi-fi",
                    "Casques studio, enceintes sans fil et équipement acoustique premium.",
                    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
            ));
            Category workspace = categoryRepository.save(new Category(
                    "Workspace Tech",
                    "workspace-tech",
                    "Claviers mécaniques, moniteurs et accessoires ergonomiques de bureau.",
                    "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80"
            ));
            Category wearables = categoryRepository.save(new Category(
                    "Montres & Wearables",
                    "montres-wearables",
                    "Montres connectées, capteurs de santé et accessoires connectés.",
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
            ));
            Category photography = categoryRepository.save(new Category(
                    "Photo & Création",
                    "photo-creation",
                    "Appareils hybrides, optiques lumineuses et stabilisation vidéo.",
                    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80"
            ));

            List<Product> products = List.of(
                    createProduct("Casque Studio ANC Pro", "casque-studio-anc-pro",
                            "Réduction de bruit active adaptative, autonomie 45h et transducteurs 40mm haute fidélité.",
                            new BigDecimal("289.00"), 18,
                            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
                            true, audio),
                    createProduct("Enceinte Acoustic Pulse", "enceinte-acoustic-pulse",
                            "Son spatial 360°, boîtier en aluminium brossé et connectivité Wi-Fi / Bluetooth 5.4.",
                            new BigDecimal("199.00"), 24,
                            "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80",
                            false, audio),
                    createProduct("Écouteurs True Wireless S2", "ecouteurs-true-wireless-s2",
                            "Audio lossless, boîtier USB-C charge rapide et résistance IPX5 pour le quotidien.",
                            new BigDecimal("149.00"), 32,
                            "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
                            false, audio),
                    createProduct("Clavier Mécanique Keychron K8 Pro", "clavier-mecanique-k8-pro",
                            "Châssis aluminium CNC, switches tactiles hot-swap et rétroéclairage RGB personnalisable.",
                            new BigDecimal("159.00"), 15,
                            "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
                            true, workspace),
                    createProduct("Souris Ergonomique Master 3S", "souris-ergonomique-master-3s",
                            "Capteur 8000 DPI multi-surfaces, molette électromagnétique silencieuse et connexion 3 appareils.",
                            new BigDecimal("109.00"), 27,
                            "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80",
                            false, workspace),
                    createProduct("Lampe Écran Minimaliste LED", "lampe-ecran-minimaliste-led",
                            "Éclairage asymétrique sans reflet, variateur tactile de température 2700K-6500K.",
                            new BigDecimal("79.00"), 40,
                            "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80",
                            false, workspace),
                    createProduct("Montre Connectée Chrono Titanium", "montre-connectee-chrono-titanium",
                            "Écran AMOLED saphir, GPS double fréquence et suivi cardiovasculaire avancé.",
                            new BigDecimal("349.00"), 12,
                            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
                            true, wearables),
                    createProduct("Bracelet Fitness Pulse Band", "bracelet-fitness-pulse-band",
                            "Autonomie 14 jours, analyse du sommeil et étanchéité 5 ATM ultra-légère.",
                            new BigDecimal("89.00"), 35,
                            "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=900&q=80",
                            false, wearables),
                    createProduct("Boîtier Hybride Lumix X-100", "boitier-hybride-lumix-x100",
                            "Capteur plein format 33MP, vidéo 4K 60fps 10-bit et stabilisation 5 axes.",
                            new BigDecimal("1290.00"), 6,
                            "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
                            true, photography),
                    createProduct("Objectif Prime 35mm f/1.4", "objectif-prime-35mm-f14",
                            "Optique lumineuse de reportage avec autofocus linéaire ultra-rapide et bokeh crémeux.",
                            new BigDecimal("649.00"), 9,
                            "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?auto=format&fit=crop&w=900&q=80",
                            false, photography)
            );
            List<Product> savedProducts = productRepository.saveAll(products);

            if (orderRepository.count() == 0) {
                User customer = userRepository.findByEmailIgnoreCase("client@shop.com").orElseThrow();
                Product p1 = savedProducts.get(0);
                Product p2 = savedProducts.get(3);

                Order sampleOrder = new Order();
                sampleOrder.setOrderNumber("ORD-2026-DEMO01");
                sampleOrder.setUser(customer);
                sampleOrder.setStatus(OrderStatus.SHIPPED);
                sampleOrder.setShippingAddress("42 Avenue Mohammed V");
                sampleOrder.setShippingCity("Casablanca");
                sampleOrder.setShippingPostalCode("20000");
                sampleOrder.setPhone("+212 6 00 11 22 33");

                OrderItem item1 = new OrderItem();
                item1.setOrder(sampleOrder);
                item1.setProduct(p1);
                item1.setProductName(p1.getName());
                item1.setUnitPrice(p1.getPrice());
                item1.setQuantity(1);
                item1.setLineTotal(p1.getPrice());

                OrderItem item2 = new OrderItem();
                item2.setOrder(sampleOrder);
                item2.setProduct(p2);
                item2.setProductName(p2.getName());
                item2.setUnitPrice(p2.getPrice());
                item2.setQuantity(1);
                item2.setLineTotal(p2.getPrice());

                sampleOrder.getItems().addAll(List.of(item1, item2));
                sampleOrder.setTotalAmount(p1.getPrice().add(p2.getPrice()));
                orderRepository.save(sampleOrder);
            }
        }
    }

    private Product createProduct(
            String name,
            String slug,
            String description,
            BigDecimal price,
            int stock,
            String imageUrl,
            boolean featured,
            Category category
    ) {
        Product p = new Product();
        p.setName(name);
        p.setSlug(slug);
        p.setDescription(description);
        p.setPrice(price);
        p.setStockQuantity(stock);
        p.setImageUrl(imageUrl);
        p.setFeatured(featured);
        p.setActive(true);
        p.setCategory(category);
        return p;
    }
}
