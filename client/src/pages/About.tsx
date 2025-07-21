import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  Users, 
  Truck, 
  Headphones,
  Phone,
  MessageCircle,
  Globe
} from "lucide-react";
import { FaWhatsapp, FaTelegram, FaFacebook } from "react-icons/fa";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <BookOpen className="text-primary" size={48} />
        </div>
        <h2 className="text-3xl font-bold text-secondary mb-4 font-arabic">
          من نحن
        </h2>
        <p className="text-xl text-gray-600">
          تعرف على روائع للنشر والتوزيع
        </p>
      </div>

      {/* Main Info */}
      <Card>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-secondary mb-4 font-arabic">
                مؤسسة روائع للنشر والتوزيع
              </h3>
              <p className="text-gray-600 mb-4 leading-relaxed">
                نحن مؤسسة رائدة في مجال نشر وتوزيع الكتب العلمية والثقافية والتربوية. 
                نهدف إلى نشر المعرفة وإثراء المحتوى العربي بأفضل الإصدارات في مختلف المجالات.
              </p>
              <p className="text-gray-600 mb-4 leading-relaxed">
                منذ تأسيسنا ونحن نعمل على توفير كتب عالية الجودة من أفضل المؤلفين والباحثين، 
                مع التركيز على الأصالة والمعاصرة في الطرح.
              </p>
              <p className="text-gray-600 leading-relaxed">
                نسعى دائماً لتقديم أفضل خدمة لعملائنا من خلال منصة إلكترونية متطورة وخدمة 
                عملاء متميزة، بالإضافة إلى برامج العضوية والجوائز التي تهدف إلى تشجيع القراءة 
                ونشر المعرفة في المجتمع.
              </p>
            </div>
            <div>
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
                alt="مكتبة روائع"
                className="rounded-xl shadow-lg w-full h-64 object-cover"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Our Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <BookOpen className="text-primary mb-4" size={32} />
            <h4 className="text-xl font-bold text-secondary mb-3">
              النشر والتوزيع
            </h4>
            <p className="text-gray-600">
              نوفر خدمات النشر والتوزيع للمؤلفين والباحثين مع ضمان الجودة والانتشار الواسع
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <Users className="text-primary mb-4" size={32} />
            <h4 className="text-xl font-bold text-secondary mb-3">
              نادي المعرفة
            </h4>
            <p className="text-gray-600">
              برنامج عضوية مميز يوفر خصومات وجوائز وخدمات حصرية لعشاق القراءة
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <Truck className="text-primary mb-4" size={32} />
            <h4 className="text-xl font-bold text-secondary mb-3">
              التوصيل السريع
            </h4>
            <p className="text-gray-600">
              شبكة توصيل موثوقة تضمن وصول كتبك بأمان وفي الوقت المحدد
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <Headphones className="text-primary mb-4" size={32} />
            <h4 className="text-xl font-bold text-secondary mb-3">
              خدمة العملاء
            </h4>
            <p className="text-gray-600">
              فريق دعم متخصص متاح على مدار الساعة لمساعدتك في أي استفسار
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Contact Information */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-2xl font-bold text-secondary mb-6 text-center">
            تواصل معنا
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <a
                  href="https://wa.me/201270439417"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-green-500 text-white w-16 h-16 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                >
                  <FaWhatsapp size={24} />
                </a>
              </div>
              <h4 className="font-bold mb-2">واتساب</h4>
              <p className="text-gray-600" dir="ltr">01270439417</p>
              <Button 
                variant="link" 
                className="text-green-500 hover:text-green-600"
                onClick={() => window.open("https://wa.me/201270439417", "_blank")}
              >
                مراسلة مباشرة
              </Button>
            </div>

            <div className="text-center">
              <div className="flex justify-center mb-4">
                <a
                  href="https://t.me/201270439417"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-500 text-white w-16 h-16 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                >
                  <FaTelegram size={24} />
                </a>
              </div>
              <h4 className="font-bold mb-2">تليجرام</h4>
              <p className="text-gray-600" dir="ltr">01270439417</p>
              <Button 
                variant="link" 
                className="text-blue-500 hover:text-blue-600"
                onClick={() => window.open("https://t.me/201270439417", "_blank")}
              >
                مراسلة مباشرة
              </Button>
            </div>

            <div className="text-center">
              <div className="flex justify-center mb-4">
                <a
                  href="https://www.facebook.com/roeia.est"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                >
                  <FaFacebook size={24} />
                </a>
              </div>
              <h4 className="font-bold mb-2">فيسبوك</h4>
              <p className="text-gray-600">roeia.est</p>
              <Button 
                variant="link" 
                className="text-blue-600 hover:text-blue-700"
                onClick={() => window.open("https://www.facebook.com/roeia.est", "_blank")}
              >
                زيارة الصفحة
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-primary/5">
          <CardContent className="p-6">
            <h4 className="text-xl font-bold text-secondary mb-4 flex items-center">
              <Globe className="ml-2 text-primary" size={24} />
              رؤيتنا
            </h4>
            <p className="text-gray-600 leading-relaxed">
              أن نكون المرجع الأول في نشر وتوزيع الكتب العربية عالية الجودة، 
              والمساهمة في بناء مجتمع قارئ ومثقف يساهم في التقدم والنهضة العلمية والثقافية.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-secondary/5">
          <CardContent className="p-6">
            <h4 className="text-xl font-bold text-secondary mb-4 flex items-center">
              <BookOpen className="ml-2 text-primary" size={24} />
              رسالتنا
            </h4>
            <p className="text-gray-600 leading-relaxed">
              نشر المعرفة وإثراء المحتوى العربي من خلال توفير كتب متنوعة وعالية الجودة، 
              وخدمة عملائنا بأفضل الطرق مع التطوير المستمر لخدماتنا ومنتجاتنا.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
